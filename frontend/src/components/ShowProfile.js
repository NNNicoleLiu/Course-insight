// developed by Nicole Liu
import React from 'react';
import { Box, Modal, Button, Avatar, Typography } from '@mui/material';

const ShowProfile = (props) => {
  // props: open, setOpen, profile
  const style = {
    width: '40%',
    minWidth: '400px',
    bgcolor: 'white',
    boxShadow: 24,
    margin: 'auto',
    mt: '80px',
    p: 2,
  };
  const titleStyle = {
    width: '25%',
    padding: '8px',
    marginLeft: '18px',
    textAlign: 'left',
    fontSize: '18px',
    fontWeight: 'bold',
    borderBottom: '1px solid #C5C5C5',
  };
  const contentStyle = {
    width: '75%',
    padding: '8px',
    marginRight: '18px',
    textAlign: 'left',
    fontSize: '18px',
    borderBottom: '1px solid #C5C5C5',
  };

  return (
    <Modal open={props.open}>
      <Box sx={style}>
        <Box
          sx={{
            border: '2px solid rgb(255, 221, 0)',
            display: 'flex',
            flexDirection: 'row',
            pl: 2,
            pt: 1,
            mb: 1,
          }}
        >
          <Avatar
            src={props.profile.image}
            alt='profile photo'
            sx={{ width: 80, height: 80, m: '8px auto' }}
          />
          <table
            style={{ width: '100%', padding: '0 20px', marginBottom: '20px' }}
          >
            <tbody style={{ width: '100%' }}>
              <tr>
                <th style={titleStyle}>Name</th>
                <td style={contentStyle}>{props.profile.username}</td>
              </tr>
              <tr>
                <th style={titleStyle}>Email</th>
                <td style={contentStyle}>{props.profile.mail}</td>
              </tr>
            </tbody>
          </table>
        </Box>
        <Box sx={{ border: '2px solid rgb(255, 221, 0)' }}>
          <h3 style={{ padding: '10px 16px' }}>Skills:</h3>
          <Box sx={{ maxHeight: '50vh', overflowY: 'scroll', px: 2 }}>
            {Object.entries(props.profile.skill_summary).map((value, index) => {
              return (
                <Typography key={index} sx={{ my: 1 }}>
                  {' '}
                  <span style={{ margin: '8px' }}>•</span>
                  {value[1]}{' '}
                </Typography>
              );
            })}
          </Box>
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            pt: 2,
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

export default ShowProfile;
