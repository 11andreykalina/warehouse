import AddShoppingCartOutlined from '@mui/icons-material/AddShoppingCartOutlined';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Snackbar, Stack, TextField, Typography } from '@mui/material';

import { getProductProfileSize, type Product } from '@/entities/product';
import type { UserMeasurements } from '@/entities/user';
import { useAddOutfitToCart } from '../model/useAddOutfitToCart';
import {
  addOutfitButtonSx,
  outfitDialogListSx,
  outfitDialogProductNameSx,
  outfitDialogRowSx,
  outfitDialogActionsSx,
} from './AddOutfitToCart.styles';

export function AddOutfitToCart({
  outfitName,
  products,
  profileMeasurements,
  disabled = false,
}: {
  outfitName: string;
  products: Product[];
  profileMeasurements: UserMeasurements;
  disabled?: boolean;
}) {
  const {
    dialogOpen,
    selectedSizes,
    notificationOpen,
    hasAllSizes,
    blockedMessage,
    duplicateMessage,
    wardrobeError,
    isButtonDisabled,
    handleOpen,
    handleSizeChange,
    handleAdd,
    handleCloseDialog,
    handleCloseNotification,
  } = useAddOutfitToCart(products, disabled);
  const hasRecommendedSize = products.some((product) => {
    const recommendedSize = getProductProfileSize(product, profileMeasurements);
    return recommendedSize ? product.availableSizes.includes(recommendedSize) : false;
  });

  return (
    <>
      {blockedMessage ? (
        <Alert role="status" severity="warning" sx={{ mb: 1 }}>
          {blockedMessage}
        </Alert>
      ) : null}
      {duplicateMessage ? (
        <Alert role="status" severity="warning" sx={{ mb: 1 }}>
          {duplicateMessage}
        </Alert>
      ) : null}
      {wardrobeError ? (
        <Alert role="alert" severity="error" sx={{ mb: 1 }}>
          {wardrobeError}
        </Alert>
      ) : null}
      <Button
        variant="contained"
        startIcon={<AddShoppingCartOutlined />}
        onClick={handleOpen}
        sx={addOutfitButtonSx}
        disabled={isButtonDisabled}
      >
        Добавить комплект в заявку
      </Button>
      <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle>Размеры комплекта</DialogTitle>
        <DialogContent>
          <Stack sx={outfitDialogListSx}>
            <Typography variant="body2" color="text.secondary">
              Выберите размер для каждой позиции комплекта «{outfitName}».
            </Typography>
            {hasRecommendedSize ? (
              <Typography variant="caption" color="success.main">
                Зелёной рамкой отмечен точный размер из вашего профиля.
              </Typography>
            ) : null}
            {products.map((product) => (
              <Stack key={product.id} sx={outfitDialogRowSx}>
                <Typography sx={outfitDialogProductNameSx}>{product.name}</Typography>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Размер"
                  value={selectedSizes[product.id] ?? ''}
                  sx={
                    selectedSizes[product.id] ===
                    getProductProfileSize(product, profileMeasurements)
                      ? {
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'success.main',
                            borderWidth: 2,
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'success.main',
                          },
                          '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'success.main',
                            borderWidth: 2,
                          },
                        }
                      : undefined
                  }
                  disabled={product.availableSizes.length === 0}
                  onChange={(event) => handleSizeChange(product.id, event.target.value)}
                >
                  {product.availableSizes.length === 0 ? (
                    <MenuItem value="">Размеры не указаны</MenuItem>
                  ) : (
                    product.availableSizes.map((size) => {
                      const recommendedSize = getProductProfileSize(product, profileMeasurements);
                      const isRecommended = size === recommendedSize;

                      return (
                        <MenuItem
                          key={size}
                          value={size}
                          sx={
                            isRecommended
                              ? {
                                  border: 2,
                                  borderColor: 'success.main',
                                }
                              : undefined
                          }
                        >
                          {size}
                        </MenuItem>
                      );
                    })
                  )}
                </TextField>
              </Stack>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions sx={outfitDialogActionsSx}>
          <Button onClick={handleCloseDialog}>Отмена</Button>
          <Button variant="contained" onClick={handleAdd} disabled={!hasAllSizes}>
            Добавить позиции
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={notificationOpen} autoHideDuration={4000} onClose={handleCloseNotification}>
        <Alert severity="success" variant="filled" onClose={handleCloseNotification}>
          Комплект добавлен в заявку
        </Alert>
      </Snackbar>
    </>
  );
}