// developed by Nicole Liu
import React from 'react';
import { Box, Modal, Button, Typography } from '@mui/material';

const GuideModal = (props) => {
  // props: open, setOpen
  return (
    <Modal
      sx={{
        '& > .MuiBackdrop-root': { backdropFilter: 'blur(2px)' },
        p: 1,
      }}
      open={props.open}
    >
      <Box
        sx={{
          width: '400px',
          bgcolor: 'white',
          boxShadow: 24,
          margin: 'auto',
          mt: '80px',
          p: 3,
        }}
      >
        <Typography variant='h6' component='h3' sx={{ mb: 1 }}>
          Tips:
          <br />
        </Typography>
        <Typography variant='h6' component='h3' sx={{ mb: 1 }}>
          Academic User? <br />
        </Typography>
        <Typography sx={{ mb: 1 }}>
          Click Profile at Top Right and Send Promotion Request to enjoy
          Academic Features.
        </Typography>
        <Typography variant='h6' component='h3' sx={{ mb: 1 }}>
          Student User? <br />
        </Typography>
        <Typography sx={{ mb: 1 }}>
          Add your completed courses to get skills summary and project
          recommendations.
        </Typography>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            mt: 3,
          }}
        >
          <Button
            variant='contained'
            color='primary'
            onClick={() => {
              props.setOpen(false);
              localStorage.removeItem('new');
            }}
          >
            Ok
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default GuideModal;
