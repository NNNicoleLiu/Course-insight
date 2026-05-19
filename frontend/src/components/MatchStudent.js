import React from 'react';
import {
  Box,
  Modal,
  Button,
  Typography,
  Card,
  CardHeader,
  Avatar,
  CardActions,
  CardContent,
  Chip,
  IconButton,
  CircularProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import axios from 'axios';
import { Height } from '@mui/icons-material';

const MatchStudent = (props) => {
  // props: open, setOpen, gid, token
  const [match, setMatch] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    const getMatch = async () => {
      setLoading(true);
      await axios({
        url: 'http://localhost:5000/group/match',
        method: 'POST',
        headers: {
          Authorization: props.token,
        },
        params: { gid: props.gid },
      })
        .then((response) => {
          console.log('match students', response.data);
          setMatch(response.data.list);
          setLoading(false);
        })
        .catch((err) => console.log(err));
    };
    getMatch();
  }, []);

  // invite a student to join the current user's group
  const clickInvite = async (email) => {
    await axios({
      url: 'http://localhost:5000/group/invite',
      method: 'POST',
      headers: {
        Authorization: props.token,
      },
      data: {
        gid: props.gid,
        user: email,
      },
    })
      .then((response) => {
        alert(response.data.message);
      })
      .catch((err) => console.log(err));
  };

  const style = {
    width: '40%',
    minWidth: '400px',
    bgcolor: 'white',
    boxShadow: 24,
    margin: 'auto',
    mt: '80px',
    maxHeight: '80%',
    overflowY: 'scroll',
  };

  return (
    <Modal open={props.open}>
      <Box sx={style}>
        <Box
          sx={{
            backgroundColor: 'rgb(255, 221, 0)',
            p: '8px',
            display: 'flex',
            flexDirection: 'row',
          }}
        >
          <Typography variant='h5' component='h4' sx={{ m: 'auto' }}>
            Students Match for Your Group:{' '}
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
        {loading ? (
          <CircularProgress
            size={60}
            sx={{
              my: 4,
              left: '40%',
              top: 60,
              position: 'relative',
            }}
          />
        ) : (
          <Box sx={{ px: 2 }}>
            {match.length === 0 ? (
              <Typography>No Matched Users.</Typography>
            ) : (
              <Box>
                {Object.entries(match).map((value, index) => {
                  return (
                    <Card key={index} sx={{ m: '10px' }}>
                      <CardHeader
                        sx={{ p: 1 }}
                        avatar={<Avatar aria-label='profile photo'></Avatar>}
                        title={value[1].name}
                        subheader={value[1].mail}
                        action={
                          <Chip
                            label='Invite'
                            color='success'
                            variant='contained'
                            sx={{ mr: 4, px: 1, fontWeight: 'bolder' }}
                            onClick={() => clickInvite(value[1].mail)}
                          />
                        }
                      />
                      <Box sx={{ p: 1 }}>
                        <Typography variant='h7'>
                          Skills your group need:
                        </Typography>
                        <Box>
                          {Object.entries(
                            value[1]['skill your group need']
                          ).map((v, idx) => {
                            console.log(v);
                            return (
                              <Chip
                                key={index}
                                label={v[1]}
                                sx={{ m: 1, fontWeight: 'bold' }}
                              />
                            );
                          })}
                        </Box>
                      </Box>
                    </Card>
                  );
                })}
              </Box>
            )}
          </Box>
        )}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            p: 2,
          }}
        >
          <Button
            variant='contained'
            onClick={() => {
              props.setOpen(false);
            }}
          >
            Close
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default MatchStudent;
