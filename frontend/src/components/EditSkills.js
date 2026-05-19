// developed by Nicole Liu
import React from 'react';
import {
  Box,
  Modal,
  Button,
  Chip,
  IconButton,
  Tooltip,
  TextField,
} from '@mui/material/';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HighlightOffRoundedIcon from '@mui/icons-material/HighlightOffRounded';
import axios from 'axios';

const EditSkills = (props) => {
  // props: open, setOpen, data, setData, token
  const [skills, setSkills] = React.useState(props.data.skill_summary);
  const [skill, setSkill] = React.useState('');
  const [add, setAdd] = React.useState(false);

  const cancelEdit = () => {
    props.setOpen(false);
    setAdd(false);
  };

  React.useEffect(() => {
    setSkills(props.data.skill_summary);
  }, [props.data.skill_summary]);

  const addSkill = () => {
    setAdd(true);
  };
  const cancelAddNew = () => {
    setAdd(false);
  };

  const addNew = () => {
    setAdd(false);
    if (skills) {
      setSkills([...skills, skill]);
    } else {
      setSkills([skill]);
    }
    setSkill('');
  };

  const deleteSkill = (idx) => {
    const newSkills = [...skills];
    newSkills.splice(idx, 1);
    setSkills(newSkills);
  };

  const saveSkill = async () => {
    const Authorization = props.token;
    props.setOpen(false);
    const data = {
      ...props.data,
      skill_summary: skills,
    };
    props.setData(data);

    await axios({
      url: 'http://localhost:5000/profiles/update',
      method: 'PUT',
      headers: {
        Authorization,
      },
      data,
    })
      .then((response) => {
        console.log('skill update', response);
      })
      .catch((err) => console.log(err));
  };

  const style = {
    width: '50%',
    minWidth: '380px',
    bgcolor: 'background.paper',
    boxShadow: 24,
    p: 2,
    maxHeight: '75vh',
    display: 'flex',
    flexDirection: 'column',
    m: 'auto',
    mt: '80px',
    overflowY: 'scroll',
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
        <Box sx={{ my: 1 }}>
          {skills && (
            <div>
              {Object.entries(skills).map((value, index) => {
                return (
                  <Chip
                    key={index}
                    label={value[1]}
                    variant='outlined'
                    sx={{ m: 1, p: '2px' }}
                    onDelete={() => {
                      deleteSkill(index);
                    }}
                  />
                );
              })}
            </div>
          )}
          <Tooltip title='Click to add your skills' placement='right'>
            <IconButton
              sx={{ m: 1, p: '4px', display: add ? 'none' : 'block' }}
              onClick={addSkill}
            >
              <AddCircleOutlineIcon color='primary' />
            </IconButton>
          </Tooltip>
          <Box sx={{ display: add ? 'block' : 'none', m: 2 }}>
            <TextField
              aria-label='input to add skill'
              size='small'
              sx={{ display: 'inline-block', mr: 1 }}
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
            />
            <Tooltip title='Add'>
              <IconButton sx={{ mx: 1, p: '4px' }} onClick={addNew}>
                <CheckCircleOutlineIcon color='success' />
              </IconButton>
            </Tooltip>
            <Tooltip title='Cancel'>
              <IconButton sx={{ p: '4px' }} onClick={cancelAddNew}>
                <HighlightOffRoundedIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            m: 1,
          }}
        >
          <Button
            variant='outlined'
            color='info'
            onClick={cancelEdit}
            sx={{ width: '100px' }}
            aria-label='cancel'
          >
            Cancel
          </Button>
          <Button
            variant='contained'
            color='success'
            onClick={saveSkill}
            sx={{ width: '100px' }}
            aria-label='save'
          >
            Save
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default EditSkills;
