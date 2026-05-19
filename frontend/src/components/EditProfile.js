// developed by Nicole Liu
import React from 'react';
import axios from 'axios';

import { Box, Modal, Button, TextField, Typography } from '@mui/material/';

const EditProfile = (props) => {
  // props: open, setOpen, data, setData, token
  const [name, setName] = React.useState(props.data.username);

  React.useEffect(() => {
    setName(props.data.username);
  }, [props.data.username]);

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

  const clickCancel = () => props.setOpen(false);

  const clickSave = async () => {
    props.setOpen(false);
    const newData = { ...props.data };
    newData.username = name;
    props.setData(newData);
    await axios({
      url: 'http://localhost:5000/profiles/update',
      method: 'PUT',
      headers: {
        Authorization: props.token,
      },
      data: newData,
    })
      .then((response) => {
        console.log('name update', response);
      })
      .catch((err) => console.log(err));
  };

  return (
    <div>
      <Modal
        open={props.open}
        sx={{
          '& > .MuiBackdrop-root': { backdropFilter: 'blur(2px)' },
          p: 2,
        }}
      >
        <Box sx={style}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              width: '100%',
              my: '4px',
            }}
          >
            <Typography variant='h6' component='h6' sx={{ m: 'auto' }}>
              Username
            </Typography>
            <TextField
              size='small'
              sx={{ ml: 1, width: '74%', p: 1 }}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
            <Typography variant='h6' component='h6' sx={{ m: 'auto' }}>
              Email
            </Typography>
            <TextField
              size='small'
              sx={{ ml: 1, width: '74%', p: 1 }}
              value={props.data.mail}
              disabled
            />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
            <Button variant='outlined' onClick={clickCancel}>
              Cancel
            </Button>
            <Button variant='contained' color='primary' onClick={clickSave}>
              Save
            </Button>
          </Box>
        </Box>
      </Modal>
    </div>
  );
};

export default EditProfile;
