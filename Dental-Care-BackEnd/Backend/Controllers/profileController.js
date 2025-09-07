const User = require('../Models/user');
const bcrypt = require('bcryptjs');

// Récupérer le profil de l'utilisateur connecté
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password -confirmPassword');
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }
        res.json(user);
    } catch (error) {
        console.error('Erreur lors de la récupération du profil:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// Mettre à jour le profil de l'utilisateur
exports.updateProfile = async (req, res) => {
    const { firstName, lastName, email, tel, address, specialization, bio } = req.body;
    
    try {
        const updateData = {
            firstName,
            lastName,
            email,
            tel,
            address,
            specialization,
            bio,
            updatedAt: Date.now()
        };

        // Si une nouvelle image est fournie
        if (req.file) {
            updateData.profileImage = `/uploads/profiles/${req.file.filename}`;
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select('-password -confirmPassword');

        if (!user) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }

        res.json({ 
            message: 'Profil mis à jour avec succès',
            user 
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour du profil:', error);
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Cet email est déjà utilisé' });
        }
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// Changer le mot de passe
exports.changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }

        // Vérifier l'ancien mot de passe
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Mot de passe actuel incorrect' });
        }

        // Hasher le nouveau mot de passe
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        user.password = hashedPassword;
        user.confirmPassword = hashedPassword; // Même valeur pour la validation
        user.updatedAt = Date.now();
        
        await user.save();

        res.json({ message: 'Mot de passe mis à jour avec succès' });
    } catch (error) {
        console.error('Erreur lors du changement de mot de passe:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// Télécharger une image de profil
exports.uploadProfileImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Aucun fichier téléchargé' });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { 
                profileImage: `/uploads/profiles/${req.file.filename}`,
                updatedAt: Date.now()
            },
            { new: true }
        ).select('-password -confirmPassword');

        res.json({ 
            message: 'Image de profil mise à jour avec succès',
            user 
        });
    } catch (error) {
        console.error('Erreur lors du téléchargement de l\'image de profil:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};
