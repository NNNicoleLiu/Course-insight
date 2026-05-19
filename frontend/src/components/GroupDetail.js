// developed by Nicole Liu
import React from 'react';
import { Box, Modal, Button, Typography, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const GroupDetail = (props) => {
  // props: open, setOpen, data
  const style = {
    width: '40%',
    minWidth: '400px',
    maxHeight: '80%',
    bgcolor: 'white',
    boxShadow: 24,
    margin: 'auto',
    mt: '100px',
    overflow: 'scroll',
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
          <Typography
            variant='h5'
            component='h4'
            sx={{ m: 'auto' }}
            onClose={() => {
              props.setOpen(false);
            }}
          >
            {props.type && props.type === 'group'
              ? 'Group Information'
              : 'Applicant Information'}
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
            {props.data.gid && (
              <tr>
                <th style={titleStyle}>Group ID</th>
                <td style={contentStyle}>{props.data.gid}</td>
              </tr>
            )}
            {props.data.mail && (
              <tr>
                <th style={titleStyle}>Email</th>
                <td style={contentStyle}>{props.data.mail}</td>
              </tr>
            )}
            <tr>
              <th style={titleStyle}>Name</th>
              <td style={contentStyle}>{props.data.name}</td>
            </tr>
            {props.data.target_project && (
              <tr>
                <th style={titleStyle}>Project ID</th>
                <td style={contentStyle}>{props.data.target_project}</td>
              </tr>
            )}
            {props.data['skill_that_match_your project'] && (
              <tr>
                <th style={titleStyle}>
                  Skills Match
                  <br />
                  The Project:
                </th>
                <td style={contentStyle}>
                  <p>
                    {props.data['skill_that_match_your project'].join(', ')}
                  </p>
                </td>
              </tr>
            )}
            {props.data['skills that match your project'] && (
              <tr>
                <th style={titleStyle}>
                  Skills Match
                  <br />
                  The Project:
                </th>
                <td style={contentStyle}>
                  <p>
                    {props.data['skills that match your project'].join(', ')}
                  </p>
                </td>
              </tr>
            )}
            {props.data.project_required_knowledge && (
              <tr>
                <th style={titleStyle}>Project Required Skills:</th>
                <td style={contentStyle}>
                  <p>{props.data.project_required_knowledge.join(', ')}</p>
                </td>
              </tr>
            )}
            <tr>
              <th style={titleStyle}>Skills Gap</th>
              <td style={contentStyle}>
                <p>{props.data.skill_gap.join(', ')}</p>
              </td>
            </tr>
            {props.data.status && (
              <tr>
                <th style={titleStyle}>Status</th>
                <td style={contentStyle}>{props.data.status}</td>
              </tr>
            )}
            {props.data.target_project && (
              <tr>
                <th style={titleStyle}>Description</th>
                <td style={contentStyle}>{props.data.description}</td>
              </tr>
            )}
          </tbody>
        </table>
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

export default GroupDetail;
