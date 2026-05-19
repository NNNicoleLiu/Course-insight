import React from 'react';
import {
  Box,
  Modal,
  Button,
  TextField,
  Typography,
  Grid,
  Alert,
} from '@mui/material/';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateGroup = (props) => {
  // props: open, setOpen, pid, token
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [alert, setAlert] = React.useState(false);
  const navigate = useNavigate();

  const style = {
    width: '40%',
    minWidth: '400px',
    alignItem: 'center',
    bgcolor: 'background.paper',
    boxShadow: 24,
    pl: 2,
    display: 'flex',
    flexDirection: 'column',
    margin: 'auto',
    mt: '200px',
  };

  const clickCancel = () => {
    props.setOpen(false);
  };
  const clickCreate = () => {
    const createGroup = async () => {
      await axios({
        url: 'http://localhost:5000/group/create',
        method: 'POST',
        headers: {
          Authorization: props.token,
        },
        data: {
          name,
          description,
          pid: props.pid,
        },
      })
        .then((response) => {
          console.log('group created', response);
          props.setOpen(false);
          navigate(0);
        })
        .catch((err) => console.log(err));
    };
    if (name.length === 0) {
      setAlert(true);
    } else {
      setAlert(false);
      createGroup();
    }
  };
  return (
    <Modal
      open={props.open}
      sx={{
        '& > .MuiBackdrop-root': { backdropFilter: 'blur(2px)' },
        p: 1,
        overflowY: 'scroll',
      }}
    >
      <Box sx={style}>
        <Grid
          container
          sx={{ m: 1 }}
          rowSpacing={2}
          alignItems='center'
          justifyContent='space-between'
        >
          {/* project id */}
          <Grid item xs={3}>
            <Typography variant='h6' component='h6'>
              Project ID:
            </Typography>
          </Grid>
          <Grid item xs={9}>
            <TextField
              disabled
              size='small'
              sx={{ width: '95%' }}
              value={props.pid}
            />
          </Grid>
          <Grid item xs={3}>
            <Typography variant='h6' component='h6'>
              Group Name:
            </Typography>
          </Grid>
          <Grid item xs={9}>
            <TextField
              label='Required'
              required
              size='small'
              sx={{ width: '95%' }}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Grid>
          {alert && (
            <Grid item xs={10}>
              <Alert
                severity='error'
                onClose={() => {
                  setAlert(false);
                }}
              >
                Group Name is Required.
              </Alert>
            </Grid>
          )}
          <Grid item xs={3}>
            <Typography variant='h6' component='h6'>
              Description:
            </Typography>
          </Grid>
          <Grid item xs={9}>
            <TextField
              size='small'
              multiline
              rows={4}
              sx={{ width: '95%' }}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Grid>
        </Grid>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            m: 2,
          }}
        >
          <Button variant='outlined' onClick={clickCancel}>
            Cancel
          </Button>
          <Button variant='contained' onClick={clickCreate}>
            Create
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default CreateGroup;
