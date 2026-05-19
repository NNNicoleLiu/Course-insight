// developed by Nicole Liu
import React from 'react';
import { Box, Modal, Typography, Button } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelIcon from '@mui/icons-material/Cancel';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const WarningModal = (props) => {
  // props: open, setOpen, msg, token, key, id,
  const navigate = useNavigate();
  const style = {
    width: '390px',
    bgcolor: 'white',
    boxShadow: 24,
    p: 2,
    margin: 'auto',
    mt: '200px',
  };

  const clickYes = async () => {
    props.setOpen(false);
    if (props.Key === 'project') {
      await axios({
        url: 'http://localhost:5000/projects/forcedelete',
        method: 'DELETE',
        headers: {
          Authorization: props.token,
        },
        data: { pid: props.id },
      })
        .then((response) => {
          props.setOpen(false);
          navigate('/projects');
          navigate(0);
        })
        .catch((err) => console.log(err));
    } else {
      await axios({
        url: 'http://localhost:5000/group/disband',
        method: 'POST',
        headers: {
          Authorization: props.token,
        },
        data: { gid: props.id },
      })
        .then((response) => {
          props.setOpen(false);
          navigate(0);
        })
        .catch((err) => {
          console.log(err);
          alert(err);
        });
    }
  };
  const clickNo = () => {
    props.setOpen(false);
  };
  return (
    <Modal open={props.open}>
      <Box sx={style}>
        <Typography variant='h6' component='h3'>
          {props.msg}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            mt: 3,
          }}
        >
          <Button
            variant='contained'
            color='warning'
            onClick={clickYes}
            startIcon={<CheckCircleOutlineIcon />}
          >
            Yes
          </Button>
          <Button
            variant='contained'
            color='primary'
            onClick={clickNo}
            startIcon={<CancelIcon />}
          >
            No
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default WarningModal;
