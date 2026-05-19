// developed by Nicole Liu
import React from 'react';
import { Box, Modal, Button, TextField, Typography } from '@mui/material/';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Promotion = (props) => {
  // propos: open, setopen, email, token
  const [reason, setReason] = React.useState('');
  const navigate = useNavigate();

  const Authorization = 'Bearer ' + localStorage.getItem('token');
  const cancelPoromotion = () => {
    props.setOpen(false);
    props.setSend(false);
  };
  const sendPoromotion = async () => {
    props.setOpen(false);
    props.setSend(true);
    await axios({
      url: 'http://localhost:5000/auth/rolechange',
      method: 'POST',
      headers: {
        Authorization,
      },
      data: {
        reason,
      },
    })
      .then((res) => {
        navigate('/profile');
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const style = {
    width: '50%',
    minWidth: '400px',
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    p: 1,
    display: 'flex',
    flexDirection: 'column',
    m: 'auto',
    mt: '120px',
  };
  return (
    <Modal
      open={props.open}
      sx={{
        '& > .MuiBackdrop-root': { backdropFilter: 'blur(2px)' },
        p: 2,
      }}
    >
      <Box sx={style}>
        <Box sx={{ display: 'flex', flexDirection: 'row', mx: 2 }}>
          <Typography variant='h6' component='h6' sx={{ m: 'auto' }}>
            Email
          </Typography>
          <TextField
            size='small'
            sx={{ width: '80%', p: 1 }}
            value={props.data}
            disabled
          />
        </Box>
        <Box sx={{ mb: '4px', mx: 2 }}>
          <TextField
            multiline
            rows={4}
            size='small'
            sx={{ width: '100%', mt: 1, mb: 1 }}
            placeholder='Explain your reasons for promotion'
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            mx: 2,
          }}
        >
          <Button variant='outlined' onClick={cancelPoromotion} size='small'>
            Cancel
          </Button>
          <Button variant='contained' onClick={sendPoromotion} size='small'>
            Apply
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default Promotion;
