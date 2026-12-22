/* =========================
   PAGE D'ENTRÉE
========================= */

(function () {

    const entree = document.getElementById("entree");
    const bandes = document.getElementById("entree-bandes");
    const progres = document.getElementById("entree-progres");
    const bouton = document.getElementById("entree-bouton");

    if (!entree) return;

    // Déjà entré pendant cette visite : on enlève la page d'entrée
    if (document.documentElement.classList.contains("deja-vu")) {
        entree.remove();
        document.body.classList.remove("entree-active");
        return;
    }

    const DUREE = 2800; // durée du chargement en millisecondes

    // Les bandes verticales qui s'ouvrent comme un rideau
    for (let i = 0; i < 10; i++) {
        const bande = document.createElement("div");
        const fond = document.createElement("div");
        fond.className = "entree-photo";
        fond.style.left = (-i * 10) + "vw";
        bande.appendChild(fond);
        bande.style.transitionDelay = (0.35 + i * 0.07) + "s";
        bandes.appendChild(bande);
    }

    // Chargement : la ligne se remplit, puis le bouton apparaît
    let charge = document.readyState === "complete";
    window.addEventListener("load", function () { charge = true; });
    setTimeout(function () { charge = true; }, 6000);

    const debut = performance.now();

    function etape(maintenant) {
        const p = Math.min((maintenant - debut) / DUREE, 1);
        progres.style.width = (p * 100) + "%";

        if (p < 1 || !charge) {
            requestAnimationFrame(etape);
        } else {
            entree.classList.add("pret");
            bouton.disabled = false;
            bouton.focus();
        }
    }

    requestAnimationFrame(etape);

    function entrer() {
        try { sessionStorage.setItem("mbeddEntree", "1"); } catch (e) {}
        entree.classList.add("ouverture");
        document.body.classList.remove("entree-active");
        setTimeout(function () { entree.remove(); }, 2000);
    }

    bouton.addEventListener("click", entrer);

})();


/* =========================
   SÉLECTION DES ÉLÉMENTS
========================= */

const ouvrirPanier = document.getElementById("ouvrir-panier");
const fermerPanier = document.getElementById("fermer-panier");
const overlay = document.getElementById("panier-overlay");

const contenuPanier = document.getElementById("contenu-panier");
const nombrePanier = document.getElementById("nombre-panier");
const totalPanier = document.getElementById("total-panier");
const boutonWhatsApp = document.getElementById("commander-whatsapp");

const formulaire = document.getElementById("formulaire-commande");

let panier = [];


/* =========================
   OUVRIR ET FERMER LE PANIER
========================= */

function ouvrirFenetrePanier() {
    overlay.classList.add("actif");
    document.body.classList.add("panier-ouvert");
    overlay.setAttribute("aria-hidden", "false");
}

function fermerFenetrePanier() {
    overlay.classList.remove("actif");
    document.body.classList.remove("panier-ouvert");
    overlay.setAttribute("aria-hidden", "true");
}

ouvrirPanier.addEventListener("click", ouvrirFenetrePanier);
fermerPanier.addEventListener("click", fermerFenetrePanier);

overlay.addEventListener("click", function (e) {
    if (e.target === overlay) {
        fermerFenetrePanier();
    }
});

document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
        fermerFenetrePanier();
    }
});


/* =========================
   AFFICHER LE PANIER
========================= */

function afficherPanier() {

    contenuPanier.innerHTML = "";

    nombrePanier.textContent = panier.reduce(
        (total, article) => total + article.quantite,
        0
    );

    totalPanier.textContent = "À confirmer";
    boutonWhatsApp.disabled = panier.length === 0;

    if (panier.length === 0) {

        contenuPanier.innerHTML = `
            <div class="panier-vide">
                <span>🛒</span>
                <p>Votre panier est actuellement vide.</p>
                <a href="#collection">DÉCOUVRIR NOS COLLECTIONS</a>
            </div>
        `;

        contenuPanier.querySelector("a").addEventListener("click", fermerFenetrePanier);
        return;
    }

    panier.forEach((article, index) => {

        const ligne = document.createElement("div");
        ligne.className = "article-panier";

        ligne.innerHTML = `
            <img src="${article.image}" alt="${article.nom}" class="image-panier">

            <div class="infos-panier">
                <h3>${article.nom}</h3>
                <p>Taille : ${article.taille} · Prix : à confirmer</p>

                <div class="quantites">
                    <button type="button" class="moins">−</button>
                    <span>${article.quantite}</span>
                    <button type="button" class="plus">+</button>
                </div>

                <button type="button" class="supprimer">Supprimer</button>
            </div>
        `;

        ligne.querySelector(".moins").addEventListener("click", () => modifierQuantite(index, -1));
        ligne.querySelector(".plus").addEventListener("click", () => modifierQuantite(index, 1));
        ligne.querySelector(".supprimer").addEventListener("click", () => supprimerArticle(index));

        contenuPanier.appendChild(ligne);
    });
}


/* =========================
   AJOUTER, MODIFIER, SUPPRIMER
========================= */

function ajouterAuPanier(nom, image, taille) {

    const article = panier.find(item => item.nom === nom && item.taille === taille);

    if (article) {
        article.quantite++;
    } else {
        panier.push({ nom: nom, image: image, taille: taille, quantite: 1 });
    }

    afficherPanier();
    ouvrirFenetrePanier();
}

function modifierQuantite(index, changement) {

    panier[index].quantite += changement;

    if (panier[index].quantite <= 0) {
        panier.splice(index, 1);
    }

    afficherPanier();
}

function supprimerArticle(index) {
    panier.splice(index, 1);
    afficherPanier();
}


/* =========================
   BOUTONS DES PRODUITS
========================= */

document.querySelectorAll(".ajouter-panier").forEach(bouton => {

    bouton.addEventListener("click", function () {

        const produit = bouton.closest(".produit");
        const choix = produit.querySelector(".choix-taille");

        // Le client doit choisir une taille
        if (!choix.value) {
            choix.reportValidity();
            return;
        }

        ajouterAuPanier(bouton.dataset.nom, bouton.dataset.image, choix.value);
    });
});


/* =========================
   COMMANDER SUR WHATSAPP
========================= */

boutonWhatsApp.addEventListener("click", function () {

    if (panier.length === 0) return;

    if (!formulaire.checkValidity()) {
        formulaire.reportValidity();
        return;
    }

    const nom = document.getElementById("nom-client").value;
    const telephone = document.getElementById("telephone-client").value;
    const adresse = document.getElementById("adresse-client").value;

    let message = "Bonjour MBËDD MI ! Je souhaite passer une commande.\n\n";

    message += "INFORMATIONS CLIENT\n";
    message += "Nom : " + nom + "\n";
    message += "Téléphone : " + telephone + "\n";
    message += "Adresse : " + adresse + "\n\n";

    message += "ARTICLES SÉLECTIONNÉS\n";

    panier.forEach(article => {
        message += "- " + article.nom;
        message += " | Taille : " + article.taille;
        message += " | Quantité : " + article.quantite + "\n";
    });

    message += "\nMerci de me confirmer les disponibilités et les prix.";

    const url = "https://wa.me/221785221980?text=" + encodeURIComponent(message);

    window.open(url, "_blank", "noopener,noreferrer");
});


/* =========================
   INITIALISATION
========================= */

afficherPanier();


/* =========================
   COMPTE À REBOURS
   Quand tu connais la date, écris-la entre les guillemets
   (heure de Dakar, avec le Z à la fin).
   Format : AAAA-MM-JJTHH:MM:SSZ   Exemple : "2027-01-15T18:00:00Z"
   Tant que c'est vide (""), le site affiche "date annoncée bientôt".
========================= */

const DATE_SORTIE = "";

(function () {

    const section = document.getElementById("lancement");
    if (!section) return;

    const jours = document.getElementById("cr-jours");
    const heures = document.getElementById("cr-heures");
    const minutes = document.getElementById("cr-minutes");
    const secondes = document.getElementById("cr-secondes");
    const dateTexte = document.getElementById("lancement-date");
    const bouton = document.getElementById("lancement-bouton");

    const cible = new Date(DATE_SORTIE).getTime();

    // Bouton : prévenir par WhatsApp
    bouton.href = "https://wa.me/221785221980?text=" + encodeURIComponent(
        "Bonjour MBËDD MI ! Je veux être prévenu(e) de la sortie de la collection."
    );

    // Pas encore de date : on affiche seulement "bientôt"
    if (!DATE_SORTIE || isNaN(cible)) {
        section.classList.add("ouvert");
        dateTexte.textContent = "DATE ANNONCÉE BIENTÔT";
        return;
    }

    // Date affichée sous le compte à rebours
    dateTexte.textContent = new Date(cible).toLocaleDateString("fr-FR", {
        day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
    }).toUpperCase() + " · " + new Date(cible).getUTCHours() + "H" +
        String(new Date(cible).getUTCMinutes()).padStart(2, "0");

    const deux = n => String(n).padStart(2, "0");

    function miseAJour() {

        const reste = cible - Date.now();

        // La collection est sortie
        if (reste <= 0) {
            section.classList.add("ouvert");
            section.querySelector("h2").textContent = "COLLECTION DISPONIBLE";
            dateTexte.textContent = "C'EST MAINTENANT";
            bouton.textContent = "VOIR LA COLLECTION";
            bouton.href = "#collection";
            bouton.removeAttribute("target");
            return false;
        }

        jours.textContent = deux(Math.floor(reste / 86400000));
        heures.textContent = deux(Math.floor(reste / 3600000) % 24);
        minutes.textContent = deux(Math.floor(reste / 60000) % 60);
        secondes.textContent = deux(Math.floor(reste / 1000) % 60);
        return true;
    }

    if (miseAJour()) {
        const minuteur = setInterval(function () {
            if (!miseAJour()) clearInterval(minuteur);
        }, 1000);
    }

})();