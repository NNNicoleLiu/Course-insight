// developed by Nicole Liu
import React from 'react';
import {
  Box,
  Modal,
  Button,
  TextField,
  Typography,
  RadioGroup,
  FormControlLabel,
  Radio,
  Grid,
  Alert,
} from '@mui/material/';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

const ProjectEdit = (props) => {
  // props: open, setOpen, data, token
  const [title, setTitle] = React.useState(
    props.data.title ? props.data.title : ''
  );
  const [background, setBackground] = React.useState(
    props.data.background ? props.data.background : ''
  );
  const [scope, setScope] = React.useState(
    props.data.scope ? props.data.scope : ''
  );
  const [knowledge, setKnowledge] = React.useState(
    props.data['Required Knowledge and skills']
      ? props.data['Required Knowledge and skills']
      : ''
  );
  const [outcome, setOutcome] = React.useState(
    props.data.outcome ? props.data.outcome : ''
  );
  const [type, setType] = React.useState(
    props.data.team_formation ? props.data.team_formation : ''
  );
  const [limit, setLimit] = React.useState(
    props.data.limit ? props.data.limit : ''
  );
  const [courses, setCourses] = React.useState(
    props.data.relevant_courses ? props.data.relevant_courses.join(', ') : ''
  );
  const [min, setMin] = React.useState(props.data.min ? props.data.min : 0);
  const [max, setMax] = React.useState(props.data.max ? props.data.max : 0);
  const [deadline, setDeadline] = React.useState(
    props.data.deadline ? dayjs(props.data.deadline) : null
  );

  const navigate = useNavigate();

  const [alertTitle, setAlertTitle] = React.useState(false);
  const [alertBg, setAlertBg] = React.useState(false);
  const [alertScope, setAlertScope] = React.useState(false);
  const [alertCourses, setAlertCourses] = React.useState(false);
  const [alertType, setAlertType] = React.useState(false);
  const [alertDeadline, setAlertDeadline] = React.useState(false);
  const [alertLimit, setAlertLimit] = React.useState(false);

  React.useEffect(() => {
    setTitle(props.data.title ? props.data.title : '');
    setBackground(props.data.background ? props.data.background : '');
    setScope(props.data.scope ? props.data.scope : '');
    setKnowledge(
      props.data['Required Knowledge and skills']
        ? props.data['Required Knowledge and skills']
        : ''
    );
    setOutcome(props.data.outcome ? props.data.outcome : '');
    setType(props.data.team_formation ? props.data.team_formation : '');
    setMin(props.data.min ? props.data.min : 1);
    setMax(props.data.max ? props.data.max : 1);
    setLimit(props.data.limit ? props.data.limit : 1);
    setCourses(
      props.data.relevant_courses ? props.data.relevant_courses.join(', ') : ''
    );
    setDeadline(
      props.data.deadline ? dayjs(props.data.deadline) : dayjs(new Date())
    );
  }, [props.data]);

  const style = {
    width: '70%',
    minWidth: '400px',
    alignItem: 'center',
    bgcolor: 'background.paper',
    boxShadow: 24,
    pl: 2,
    display: 'flex',
    flexDirection: 'column',
    m: 'auto',
    maxHeight: '95vh',
    overflowY: 'scroll',
  };
  const clickCancel = () => {
    props.setOpen(false);
  };

  const checkEmpty = (key) => {
    if (key === 'title') {
      if (title.length === 0) {
        setAlertTitle(true);
      } else {
        setAlertTitle(false);
      }
    } else if (key === 'bg') {
      if (background.length === 0) {
        setAlertBg(true);
      } else {
        setAlertBg(false);
      }
    } else if (key === 'scope') {
      if (scope.length === 0) {
        setAlertScope(true);
      } else {
        setAlertScope(false);
      }
    } else if (key === 'course') {
      if (courses.length === 0) {
        setAlertCourses(true);
      } else {
        setAlertCourses(false);
      }
    }
  };

  const clickSave = async () => {
    if (title.length === 0) {
      setAlertTitle(true);
      return;
    }
    setAlertTitle(false);
    if (background.length === 0) {
      setAlertBg(true);
      return;
    }
    setAlertBg(false);
    if (!type) {
      setAlertType(true);
      return;
    }
    setAlertType(false);
    if (!deadline) {
      setAlertDeadline(true);
      return;
    }
    setAlertDeadline(false);
    if (scope.length === 0) {
      setAlertScope(true);
      return;
    }
    setAlertScope(false);
    let newData;
    let method;
    let url;

    const coursesList = courses.split(', ');
    if (coursesList.length === 0) {
      setAlertCourses(true);
      return;
    }
    setAlertCourses(false);
    const newDeadline = deadline.format('YYYY-MM-DD HH:mm');
    if (Object.keys(props.data).length !== 0) {
      method = 'PUT';
      url = 'http://localhost:5000/projects/editproject';
      newData = {
        ...props.data,
        title: title,
        background: background,
        scope: scope,
        'Required Knowledge and skills': knowledge,
        outcome: outcome,
        limit: parseInt(limit),
        team_formation: type,
        relevant_courses: coursesList,
        deadline: newDeadline,
      };
    } else {
      method = 'POST';
      url = 'http://localhost:5000/projects/add';
      newData = {
        title: title,
        background: background,
        scope: scope,
        'Required Knowledge and skills': knowledge,
        outcome: outcome,
        limit: parseInt(limit),
        team_formation: type,
        relevant_courses: coursesList,
        deadline: newDeadline,
      };
    }
    if (newData === props.data) {
      props.setOpen(false);
      return;
    }
    if (type === 'group') {
      newData.min = parseInt(min);
      newData.max = parseInt(max);
    }
    await axios({
      url,
      method,
      headers: {
        Authorization: props.token,
      },
      data: newData,
    })
      .then((response) => {
        props.setOpen(false);
        navigate(0);
      })
      .catch((err) => console.log(err));
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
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
            columns={{ sm: 8, md: 12 }}
          >
            {/* title */}
            <Grid sm={8} md={2}>
              <Typography variant='h6' component='h6'>
                Project Title:
              </Typography>
            </Grid>
            <Grid item sm={8} md={10}>
              <TextField
                aria-label='project title'
                label='Required'
                required
                size='small'
                sx={{ width: '95%' }}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Grid>
            {alertTitle && (
              <Grid item sm={8} md={12}>
                <Alert
                  severity='error'
                  sx={{ width: '80%' }}
                  onClose={() => {
                    setAlertTitle(false);
                  }}
                >
                  Project Title is Required.
                </Alert>
              </Grid>
            )}
            {/* background */}
            <Grid item sm={8} md={2}>
              <Typography variant='h6' component='h6'>
                Background:
              </Typography>
            </Grid>
            <Grid item sm={8} md={10}>
              <TextField
                aria-label='project background'
                label='Required'
                required
                multiline
                rows={2}
                size='small'
                sx={{ width: '95%' }}
                value={background}
                onChange={(e) => setBackground(e.target.value)}
              />
            </Grid>
            {alertBg && (
              <Grid item sm={8} md={12}>
                <Alert
                  severity='error'
                  sx={{ width: '80%' }}
                  onClose={() => {
                    setAlertBg(false);
                  }}
                >
                  Project Background is Required.
                </Alert>
              </Grid>
            )}
            {/* team formation */}
            <Grid item sm={8} md={2}>
              <Typography variant='h6' component='h6'>
                Project Type:
              </Typography>
            </Grid>
            <Grid item sm={8} md={3}>
              <RadioGroup
                row
                aria-label='project type'
                name='row-radio-buttons-group'
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <FormControlLabel
                  value='group'
                  control={<Radio />}
                  label='Group'
                />
                <FormControlLabel
                  value='individual'
                  control={<Radio />}
                  label='Individual'
                />
              </RadioGroup>
            </Grid>
            <Grid item sm={8} md={2}>
              <Typography variant='h6' component='h6'>
                Applicants Limits:
              </Typography>
            </Grid>
            <Grid item sm={8} md={4}>
              <TextField
                aria-label='project limit'
                size='small'
                type='number'
                value={limit}
                onChange={(e) => {
                  if (parseInt(e.target.value) < props.data.limit) {
                    setAlertLimit(true);
                  } else {
                    setAlertLimit(false);
                    setLimit(e.target.value);
                  }
                }}
              />
            </Grid>
            {alertLimit && (
              <Grid item sm={8} md={12}>
                <Alert
                  severity='error'
                  sx={{ width: '80%' }}
                  onClose={() => {
                    setAlertLimit(false);
                  }}
                >
                  Limit can not be smaller than previous value.
                </Alert>
              </Grid>
            )}
            {alertType && (
              <Grid item sm={8} md={12}>
                <Alert
                  severity='error'
                  sx={{ width: '80%' }}
                  onClose={() => {
                    setAlertType(false);
                  }}
                >
                  Project Type is Required.
                </Alert>
              </Grid>
            )}
            {/* group size */}
            {type === 'group' && (
              <>
                <Grid item sm={8} md={2}>
                  <Typography variant='h6' component='h6'>
                    Group Size:
                  </Typography>
                </Grid>
                <Grid item sm={4} md={3}>
                  <TextField
                    aria-label='project min size'
                    size='small'
                    label='Min size'
                    type='number'
                    value={min}
                    onChange={(e) => setMin(e.target.value)}
                  />
                </Grid>
                <Grid item sm={4} md={7}>
                  <TextField
                    aria-label='project max size'
                    size='small'
                    label='Max size'
                    type='number'
                    value={max}
                    onChange={(e) => setMax(e.target.value)}
                  />
                </Grid>
              </>
            )}
            {/* project deadline */}
            <Grid item sm={8} md={2}>
              <Typography variant='h6' component='h6'>
                Deadline:
              </Typography>
            </Grid>
            <Grid item sm={8} md={10}>
              <DemoContainer
                components={['DateTimePicker']}
                sx={{ width: '280px', py: 0 }}
              >
                <DateTimePicker
                  value={deadline}
                  onChange={(newValue) => setDeadline(newValue)}
                />
              </DemoContainer>
            </Grid>
            {alertDeadline && (
              <Grid item sm={8} md={12}>
                <Alert
                  severity='error'
                  sx={{ width: '80%' }}
                  onClose={() => {
                    setAlertDeadline(false);
                  }}
                >
                  Project application deadline is Required.
                </Alert>
              </Grid>
            )}
            {/* scope */}
            <Grid item sm={8} md={2}>
              <Typography variant='h6' component='h6'>
                Project Scope:
              </Typography>
            </Grid>
            <Grid item sm={8} md={10}>
              <TextField
                aria-label='project scope'
                label='Required'
                required
                multiline
                rows={3}
                size='small'
                sx={{ width: '95%' }}
                value={scope}
                onChange={(e) => setScope(e.target.value)}
              />
            </Grid>
            {alertScope && (
              <Grid item sm={8} md={12}>
                <Alert
                  severity='error'
                  sx={{ width: '80%' }}
                  onClose={() => {
                    setAlertScope(false);
                  }}
                >
                  Project Scope is Required.
                </Alert>
              </Grid>
            )}
            {/* required knowledge */}
            <Grid item sm={8} md={2}>
              <Typography variant='h6' component='h6'>
                Required
                <br />
                Knowledge and Skills:
              </Typography>
            </Grid>
            <Grid item sm={8} md={10}>
              <TextField
                aria-label='project requirement'
                multiline
                rows={3}
                size='small'
                sx={{ width: '95%' }}
                value={knowledge}
                onChange={(e) => setKnowledge(e.target.value)}
              />
            </Grid>
            {/* relavant Courses */}
            <Grid item sm={8} md={2}>
              <Typography variant='h6' component='h6'>
                Relevant
                <br />
                Courses:
              </Typography>
            </Grid>
            <Grid item sm={8} md={10}>
              <TextField
                aria-label='project courses'
                placeholder="Seperate course by ', ' e.g. COMP9021, COMP9024"
                size='small'
                sx={{ width: '95%' }}
                value={courses}
                onChange={(e) => setCourses(e.target.value)}
              />
            </Grid>
            {alertCourses && (
              <Grid item sm={8} md={12}>
                <Alert
                  severity='error'
                  sx={{ width: '80%' }}
                  onClose={() => {
                    setAlertBg(false);
                  }}
                >
                  Relevant Courses are Required. e.g. COMP9021, COMP9020
                </Alert>
              </Grid>
            )}
            {/* outcome */}
            <Grid item sm={8} md={2}>
              <Typography variant='h6' component='h6'>
                Expected Outcome:
              </Typography>
            </Grid>
            <Grid item sm={8} md={10}>
              <TextField
                aria-label='project outcome'
                multiline
                rows={3}
                size='small'
                sx={{ width: '95%' }}
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
              />
            </Grid>
          </Grid>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
              my: 2,
              mx: 4,
            }}
          >
            <Button variant='outlined' onClick={clickCancel}>
              Cancel
            </Button>
            <Button variant='contained' onClick={clickSave}>
              Save
            </Button>
          </Box>
        </Box>
      </Modal>
    </LocalizationProvider>
  );
};

export default ProjectEdit;
