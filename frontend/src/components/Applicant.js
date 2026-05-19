// developed by Nicole Liu
import React from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HighlightOffRoundedIcon from '@mui/icons-material/HighlightOffRounded';

import {
  Box,
  Modal,
  Button,
  Typography,
  TextField,
  IconButton,
} from '@mui/material/';
import CloseIcon from '@mui/icons-material/Close';

const Applicant = (props) => {
  // props: open, setOpen, data
  const [msg, setMsg] = React.useState('');
  const [reject, setReject] = React.useState(false);
  const [err, setErr] = React.useState(false);
  const textFieldRef = React.useRef(null);
  const navigate = useNavigate();
  const style = {
    width: '40%',
    minWidth: '400px',
    bgcolor: 'background.paper',
    boxShadow: 24,
    m: 'auto',
    mt: '160px',
  };

  const titleStyle = {
    width: '25%',
    padding: '10px',
    marginLeft: '18px',
    textAlign: 'left',
    fontSize: '18px',
    fontWeight: 'bold',
    borderBottom: '1px solid #C5C5C5',
  };
  const contentStyle = {
    width: '75%',
    padding: '10px',
    marginRight: '18px',
    textAlign: 'left',
    fontSize: '18px',
    borderBottom: '1px solid #C5C5C5',
  };

  const clickReject = () => {
    setReject(true);
  };
  const Authorization = 'Bearer ' + localStorage.getItem('token');
  const clickApprove = async () => {
    const reply = 'APPROVED';
    const applicator = props.data.email;
    await axios({
      url: 'http://localhost:5000/admin/rolechanged',
      method: 'POST',
      headers: {
        Authorization,
      },
      data: {
        reply,
        applicator,
      },
    })
      .then((res) => {
        navigate('/dashboard');
        props.setOpen(false);
        window.location.reload();
      })
      .catch((err) => {
        alert(err);
      });
  };

  const confirmReject = async () => {
    if (!msg) {
      setErr(true);
      textFieldRef.current.focus();
    } else {
      setErr(false);
      props.setOpen(false);
      setReject(false);
    }

    const reply = 'REJECTED';
    const applicator = props.data.email;
    props.setOpen(false);
    await axios({
      url: 'http://localhost:5000/admin/rolechanged',
      method: 'POST',
      headers: {
        Authorization,
      },
      data: {
        reply,
        message: msg,
        applicator,
      },
    })
      .then((res) => {
        window.location.reload();
      })
      .catch((err) => {
        alert(err);
      });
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
              backgroundColor: 'rgb(255, 221, 0)',
              p: '8px',
              display: 'flex',
              flexDirection: 'row',
            }}
          >
            <Typography
              variant='h5'
              component='h4'
              sx={{ m: 'auto' }}
              onClose={() => {
                props.setOpen(false);
              }}
            >
              Applicant Information{' '}
            </Typography>
            <IconButton
              aria-label='close'
              onClick={() => {
                props.setOpen(false);
              }}
            >
              <CloseIcon color='black' />
            </IconButton>
          </Box>
          <table
            style={{ width: '100%', padding: '0 20px', marginBottom: '20px' }}
          >
            <tbody style={{ width: '100%' }}>
              <tr>
                <th style={titleStyle}>Name</th>
                <td style={contentStyle}>{props.data.name}</td>
              </tr>
              <tr>
                <th style={titleStyle}>Email</th>
                <td style={contentStyle}>{props.data.email}</td>
              </tr>
              <tr>
                <th style={titleStyle}>Reason</th>
                <td style={contentStyle}>{props.data.reason}</td>
              </tr>
              <tr>
                <th style={titleStyle}>Apply Time</th>
                <td style={contentStyle}>{props.data['apply Time']}</td>
              </tr>
            </tbody>
          </table>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              px: 3,
              py: 2,
            }}
          >
            <Button
              variant='contained'
              color='warning'
              sx={{ width: '120px' }}
              startIcon={<HighlightOffRoundedIcon />}
              onClick={clickReject}
            >
              Reject
            </Button>
            <Button
              variant='contained'
              color='success'
              onClick={clickApprove}
              startIcon={<CheckCircleOutlineIcon />}
              sx={{ width: '120px' }}
            >
              Approve
            </Button>
          </Box>
          <Box
            sx={{
              textAlign: 'right',
              px: 3,
              py: 2,
              display: reject ? 'block' : 'none',
            }}
          >
            <TextField
              required
              fullWidth
              multiline
              rows={2}
              size='small'
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              label='Please leave some message for rejection.'
              autoFocus={err}
              inputRef={textFieldRef}
              color={err ? 'error' : 'primary'}
            />
            <Button
              variant='outlined'
              onClick={confirmReject}
              startIcon={<CheckCircleOutlineIcon />}
              sx={{ width: '120px', mt: 2 }}
            >
              Confirm
            </Button>
          </Box>
        </Box>
      </Modal>
    </div>
  );
};

export default Applicant;
