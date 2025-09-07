import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Avatar, 
  TextField, 
  Button, 
  Grid,
  Divider,
  IconButton,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText
} from '@mui/material';
import { Edit, Save, Cancel, Lock, PhotoCamera } from '@mui/icons-material';
import Navbar from '../components/Navbar';
import Sidebar from '../components/sidebar';
import { profileService } from '../services/api';

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  const [changePasswordDialog, setChangePasswordDialog] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [userData, setUserData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    tel: '',
    address: '',
    specialization: 'Dentist',
    bio: '',
    profileImage: ''
  });

  const [formData, setFormData] = useState({ ...userData });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  // Charger les données du profil au montage du composant
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const data = await profileService.getProfile();
        setUserData(data);
        setFormData(data);
        if (data.profileImage) {
          setImagePreview(`http://localhost:5000${data.profileImage}`);
        }
      } catch (error) {
        console.error('Erreur lors du chargement du profil:', error);
        showSnackbar('Erreur lors du chargement du profil', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setOpenSnackbar(true);
  };

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };

  const handleEdit = () => {
    setFormData({ ...userData });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setSelectedImage(null);
    setImagePreview('');
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);
      
      // Mise à jour des informations de base
      const updatedProfile = await profileService.updateProfile({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        tel: formData.tel,
        address: formData.address,
        specialization: formData.specialization,
        bio: formData.bio
      });
      
      // Mise à jour de l'image si une nouvelle a été sélectionnée
      if (selectedImage) {
        await profileService.uploadProfileImage(selectedImage);
      }
      
      // Recharger les données du profil
      const data = await profileService.getProfile();
      setUserData(data);
      setFormData(data);
      setSelectedImage(null);
      
      if (data.profileImage) {
        setImagePreview(`http://localhost:5000${data.profileImage}`);
      }
      
      showSnackbar('Profil mis à jour avec succès');
      setIsEditing(false);
    } catch (error) {
      console.error('Erreur lors de la mise à jour du profil:', error);
      showSnackbar(error.message || 'Erreur lors de la mise à jour du profil', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenPasswordDialog = () => {
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setChangePasswordDialog(true);
  };

  const handleClosePasswordDialog = () => {
    setChangePasswordDialog(false);
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSavePassword = async () => {
    try {
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        showSnackbar('Les nouveaux mots de passe ne correspondent pas', 'error');
        return;
      }

      await profileService.changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );
      
      showSnackbar('Mot de passe mis à jour avec succès');
      setChangePasswordDialog(false);
    } catch (error) {
      console.error('Erreur lors du changement de mot de passe:', error);
      showSnackbar(error.message || 'Erreur lors du changement de mot de passe', 'error');
    }
  };

  const fullName = `${userData.firstName || ''} ${userData.lastName || ''}`.trim();

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <Navbar />
      <Box height={70} />
      <Box sx={{ display: 'flex' }}>
        <Sidebar />
        <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
          <Paper elevation={3} sx={{ p: 4, maxWidth: 800, mx: 'auto' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h4" component="h1">
                Mon Profil
              </Typography>
              {!isEditing ? (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<Edit />}
                  onClick={handleEdit}
                  disabled={isLoading}
                >
                  Modifier
                </Button>
              ) : (
                <Box>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<Save />}
                    onClick={handleSave}
                    sx={{ mr: 2 }}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Enregistrement...' : 'Enregistrer'}
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Cancel />}
                    onClick={handleCancel}
                    disabled={isLoading}
                  >
                    Annuler
                  </Button>
                </Box>
              )}
            </Box>

            <Grid container spacing={4}>
              <Grid item xs={12} md={4}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Box sx={{ position: 'relative' }}>
                    <Avatar
                      src={imagePreview || userData.profileImage}
                      sx={{
                        width: 150,
                        height: 150,
                        fontSize: '3rem',
                        bgcolor: 'primary.main',
                        mb: 2
                      }}
                    >
                      {fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </Avatar>
                    {isEditing && (
                      <IconButton
                        color="primary"
                        aria-label="upload picture"
                        component="label"
                        sx={{
                          position: 'absolute',
                          bottom: 10,
                          right: 10,
                          backgroundColor: 'background.paper',
                          '&:hover': {
                            backgroundColor: 'action.hover'
                          }
                        }}
                      >
                        <input
                          hidden
                          accept="image/*"
                          type="file"
                          onChange={handleImageChange}
                        />
                        <PhotoCamera />
                      </IconButton>
                    )}
                  </Box>
                  {isEditing && (
                    <Button 
                      variant="outlined" 
                      component="label" 
                      size="small"
                      sx={{ mb: 2 }}
                    >
                      Changer la photo
                      <input 
                        type="file" 
                        hidden 
                        accept="image/*" 
                        onChange={handleImageChange}
                      />
                    </Button>
                  )}
                  <Typography variant="h6" sx={{ mt: 1, fontWeight: 'bold', textAlign: 'center' }}>
                    {fullName || 'Non renseigné'}
                  </Typography>
                  <Typography color="text.secondary" sx={{ textAlign: 'center' }}>
                    {userData.specialization || 'Spécialité non définie'}
                  </Typography>
                </Box>
              </Grid>
              
              <Grid item xs={12} md={8}>
                <Typography variant="h6" gutterBottom>Informations personnelles</Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Prénom"
                      name="firstName"
                      value={isEditing ? formData.firstName : userData.firstName}
                      onChange={handleChange}
                      disabled={!isEditing}
                      margin="normal"
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Nom"
                      name="lastName"
                      value={isEditing ? formData.lastName : userData.lastName}
                      onChange={handleChange}
                      disabled={!isEditing}
                      margin="normal"
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Spécialisation"
                      name="specialization"
                      value={isEditing ? formData.specialization : userData.specialization}
                      onChange={handleChange}
                      disabled={!isEditing}
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Email"
                      name="email"
                      type="email"
                      value={isEditing ? formData.email : userData.email}
                      onChange={handleChange}
                      disabled={!isEditing}
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Téléphone"
                      name="tel"
                      value={isEditing ? formData.tel : userData.tel}
                      onChange={handleChange}
                      disabled={!isEditing}
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Adresse"
                      name="address"
                      value={isEditing ? formData.address : userData.address}
                      onChange={handleChange}
                      disabled={!isEditing}
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Biographie"
                      name="bio"
                      multiline
                      rows={4}
                      value={isEditing ? formData.bio : userData.bio}
                      onChange={handleChange}
                      disabled={!isEditing}
                      margin="normal"
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>

            {!isEditing && (
              <Box sx={{ mt: 4, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                <Typography variant="h6" gutterBottom>Sécurité</Typography>
                <Button 
                  variant="outlined" 
                  color="primary"
                  startIcon={<Lock />}
                  onClick={handleOpenPasswordDialog}
                >
                  Changer le mot de passe
                </Button>
              </Box>
            )}

            {/* Boîte de dialogue de changement de mot de passe */}
            <Dialog open={changePasswordDialog} onClose={handleClosePasswordDialog}>
              <DialogTitle>Changer le mot de passe</DialogTitle>
              <DialogContent>
                <DialogContentText>
                  Pour changer votre mot de passe, veuillez saisir votre mot de passe actuel puis votre nouveau mot de passe.
                </DialogContentText>
                <TextField
                  autoFocus
                  margin="dense"
                  name="currentPassword"
                  label="Mot de passe actuel"
                  type="password"
                  fullWidth
                  variant="outlined"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  sx={{ mt: 2 }}
                />
                <TextField
                  margin="dense"
                  name="newPassword"
                  label="Nouveau mot de passe"
                  type="password"
                  fullWidth
                  variant="outlined"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  sx={{ mt: 2 }}
                />
                <TextField
                  margin="dense"
                  name="confirmPassword"
                  label="Confirmer le nouveau mot de passe"
                  type="password"
                  fullWidth
                  variant="outlined"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  sx={{ mt: 2 }}
                  error={passwordData.newPassword !== passwordData.confirmPassword && passwordData.confirmPassword !== ''}
                  helperText={passwordData.newPassword !== passwordData.confirmPassword && passwordData.confirmPassword !== '' ? 'Les mots de passe ne correspondent pas' : ''}
                />
              </DialogContent>
              <DialogActions>
                <Button onClick={handleClosePasswordDialog} color="primary">
                  Annuler
                </Button>
                <Button 
                  onClick={handleSavePassword} 
                  color="primary"
                  disabled={
                    !passwordData.currentPassword || 
                    !passwordData.newPassword || 
                    passwordData.newPassword !== passwordData.confirmPassword
                  }
                >
                  Enregistrer
                </Button>
              </DialogActions>
            </Dialog>
          </Paper>
          
          {/* Snackbar pour les notifications */}
          <Snackbar 
            open={openSnackbar} 
            autoHideDuration={6000} 
            onClose={handleCloseSnackbar}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          >
            <Alert 
              onClose={handleCloseSnackbar} 
              severity={snackbarSeverity}
              sx={{ width: '100%' }}
            >
              {snackbarMessage}
            </Alert>
          </Snackbar>
        </Box>
      </Box>
    </>
  );
}
