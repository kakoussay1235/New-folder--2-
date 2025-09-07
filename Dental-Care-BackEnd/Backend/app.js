console.log('Démarrage de l\'application...');
const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');

console.log('Initialisation d\'Express...');
const app = express();

// Import des routes
const userRoutes = require('./Routes/users-routes');
const clinicalRoutes = require('./Routes/clinical-routes');
const visitRoutes = require('./Routes/visit-routes');
const contactUsRoutes = require('./Routes/contactUS-routes');
const profileRoutes = require('./Routes/profileRoutes');

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors());

// Configuration CORS
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    next();
});

// Servir les fichiers statiques du dossier uploads
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));


// Routes API
app.use('/api/user', userRoutes);
app.use('/api/clinical', clinicalRoutes);
app.use('/api/visit', visitRoutes);
app.use('/api/contactUs', contactUsRoutes);
app.use('/api/profile', profileRoutes);

// Gestion des erreurs 404
app.use((req, res, next) => {
    const error = new Error('Route non trouvée');
    error.status = 404;
    next(error);
});

// Gestionnaire d'erreurs global
app.use((error, req, res, next) => {
    if (res.headerSent) {
        return next(error);
    }
    
    res.status(error.status || 500);
    res.json({
        error: {
            message: error.message || 'Une erreur inattendue est survenue',
            status: error.status || 500
        }
    });
});


// Configuration de la connexion MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/DentalCareDB';

console.log('Tentative de connexion à MongoDB...');
console.log('URI de connexion:', MONGODB_URI);

mongoose
    .connect(MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true
    })
    .then(() => {
        console.log('✅ Connecté à la base de données MongoDB');
        
        // Démarrer le serveur
        const PORT = process.env.PORT || 5000;
        app.listen(PORT, '0.0.0.0', () => {
            console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
        }).on('error', (err) => {
            console.error('❌ Erreur lors du démarrage du serveur:', err);
        });
    })
    .catch(error => {
        console.error('❌ Erreur de connexion à la base de données:', error.message);
        console.error('Détails de l\'erreur:', error);
        process.exit(1);
    });

mongoose.set('strictQuery', false);
