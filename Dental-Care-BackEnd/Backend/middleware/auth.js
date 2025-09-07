const jwt = require('jsonwebtoken');
const User = require('../Models/user');

module.exports = async (req, res, next) => {
    try {
        // Récupérer le token du header Authorization
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ message: 'Accès non autorisé. Token manquant.' });
        }

        // Vérifier le token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'votre_clé_secrète');
        
        // Trouver l'utilisateur correspondant
        const user = await User.findOne({ _id: decoded.userId });
        
        if (!user) {
            return res.status(401).json({ message: 'Utilisateur non trouvé.' });
        }

        // Ajouter l'utilisateur à la requête
        req.user = user;
        req.token = token;
        
        next();
    } catch (error) {
        console.error('Erreur d\'authentification:', error);
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: 'Token invalide.' });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expiré.' });
        }
        
        res.status(500).json({ message: 'Erreur d\'authentification.' });
    }
};
