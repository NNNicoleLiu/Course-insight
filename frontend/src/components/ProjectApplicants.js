// developed by Nicole Liu
import * as React from 'react';
import PropTypes from 'prop-types';
import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Checkbox from '@mui/material/Checkbox';
import { Button, Alert, Tooltip, Rating } from '@mui/material';
import ShowProfile from './ShowProfile';
import GroupDetail from './GroupDetail';
import axios from 'axios';
import { styled } from '@mui/material/styles';

const headCells = [
  {
    id: 'rank',
    label: 'Rank',
  },
  {
    id: 'email',
    label: 'Applicant Info',
  },
];

const checkProfileBtn = {
  border: 'none',
  textDecoration: 'underline',
  backgroundColor: 'inherit',
  color: 'blue',
  cursor: 'pointer',
  fontSize: '1rem',
};

function EnhancedTableHead(props) {
  const { onSelectAllClick, numSelected, rowCount } = props;

  return (
    <TableHead>
      <TableRow>
        <TableCell padding='checkbox'>
          <Checkbox
            color='primary'
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={rowCount > 0 && numSelected === rowCount}
            onChange={onSelectAllClick}
            inputProps={{
              'aria-label': 'select all applicants',
            }}
          />
        </TableCell>
        {headCells.map((headCell) => (
          <TableCell key={headCell.id} align={'left'} sx={{ px: 1, py: 0 }}>
            {headCell.label}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

EnhancedTableHead.propTypes = {
  numSelected: PropTypes.number.isRequired,
  onSelectAllClick: PropTypes.func.isRequired,
  rowCount: PropTypes.number.isRequired,
};

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:nth-of-type(odd)': {
    backgroundColor: '#E0E0E0',
  },
  // hide last border
  '&:last-child td, &:last-child th': {
    border: 0,
  },
}));

function EnhancedTableToolbar(props) {
  const { numSelected, limit, clickApprove } = props;

  return (
    <Toolbar
      sx={{
        pl: { sm: 2 },
        pr: { xs: 1, sm: 1 },
        ...(numSelected > 0 && {
          bgcolor: (theme) =>
            alpha(
              theme.palette.primary.main,
              theme.palette.action.activatedOpacity
            ),
        }),
      }}
    >
      {numSelected > 0 ? (
        <Typography
          sx={{ flex: '1 1 100%' }}
          color='inherit'
          variant='subtitle1'
          component='div'
        >
          {numSelected > 0 && (
            <div>
              <span style={{ marginRight: '10px' }}>
                {numSelected} selected{' '}
              </span>
              <Button
                variant='contained'
                color='success'
                size='small'
                sx={{ my: 1 }}
                onClick={clickApprove}
              >
                approve selected
              </Button>
            </div>
          )}
        </Typography>
      ) : (
        <Typography
          sx={{ flex: '1 1 100%' }}
          variant='h7'
          id='tableTitle'
          component='div'
        >
          Limit: {limit}
        </Typography>
      )}
    </Toolbar>
  );
}

EnhancedTableToolbar.propTypes = {
  numSelected: PropTypes.number.isRequired,
};

const ProjectApplicants = (props) => {
  // props: applicants, token, project
  console.log('applicants', props);
  const [selected, setSelected] = React.useState([]);
  const [profile, setProfile] = React.useState(null);
  const [openProfile, setOpenProfile] = React.useState(false);
  const [openGroupDetail, setOpenGroupDetail] = React.useState(false);
  const [detailData, setDetailData] = React.useState(null);
  const [alert, setAlert] = React.useState(false);
  const [member, setMember] = React.useState(
    props.project.member ? props.project.member : []
  );

  React.useEffect(() => {
    setMember(props.project.member ? props.project.member : []);
  }, [props.project]);

  const clickProfile = (email) => {
    const checkProfile = async () => {
      await axios
        .get('http://localhost:5000/profiles/view', {
          headers: {
            Authorization: props.token,
          },
          params: { user_mail: email },
        })
        .then((response) => {
          console.log('check profile', response.data);
          setProfile(response.data);
        })
        .catch((err) => console.log(err));
    };
    checkProfile();
    setOpenProfile(true);
  };

  const clickMore = (index) => {
    setDetailData(props.applicants[index]);
    setOpenGroupDetail(true);
  };

  const checkApproved = async (index) => {
    await axios
      .get('http://localhost:5000/group/getgroup', {
        headers: {
          Authorization: props.token,
        },
        params: { gid: props.project.member[index] },
      })
      .then((response) => {
        setDetailData(response.data.groups);
        setOpenGroupDetail(true);
      })
      .catch((err) => console.log(err));
  };

  const clickApprove = () => {
    if (selected.length > props.project.limit - props.project.member.length) {
      setAlert(true);
    } else {
      let url = 'http://localhost:5000/projects/approve';
      if (props.project.team_formation === 'group') {
        url = 'http://localhost:5000/projects/groupapprove';
      }
      const approveApplicants = async (selected) => {
        if (selected.length === 0) return;
        let data;
        if (props.project.team_formation === 'individual') {
          data = {
            student_mail: props.applicants[selected[0]].mail,
            pid: props.project.pid,
          };
          setMember(member.push(props.applicants[selected[0]].mail));
        } else {
          data = {
            gid: props.applicants[selected[0]].gid,
            pid: props.project.pid,
          };
          setMember(member.push(props.applicants[selected[0]].gid));
        }
        console.log(selected[0]);
        await axios({
          url,
          method: 'POST',
          headers: {
            Authorization: props.token,
          },
          data,
        })
          .then((response) => {
            console.log('approved', response.data);
            approveApplicants(selected.slice(1));
          })
          .catch((err) => console.log(err));
      };
      approveApplicants(selected);
      props.setApplicants(
        props.applicants.filter((_, index) => !selected.includes(index))
      );
    }
  };

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelected = props.applicants.map((value, index) => index);
      console.log('newSelected', newSelected);
      setSelected(newSelected);
      if (selected.length > props.project.limit - props.project.member.length) {
        setAlert(true);
      }
      return;
    }
    setSelected([]);
  };

  const handleClick = (event, id) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }
    setSelected(newSelected);
  };

  const isSelected = (id) => selected.indexOf(id) !== -1;

  return (
    <Box
      sx={{
        width: '100%',
        borderRadius: '0 0 24px 24px',
        border: '1px solid rgb(255, 221, 0)',
        p: 1,
      }}
    >
      {props.project.member && props.project.member.length > 0 && (
        <Box sx={{ p: 1 }}>
          <h3
            style={{ borderBottom: '1px solid #C5C5C582', padding: '10px 0' }}
          >
            Approved Applicants:
          </h3>
          {props.project.team_formation === 'individual' && (
            <>
              {Object.entries(props.project.member).map((value, index) => {
                return (
                  <Tooltip title='Click to Check Profile' placement='top'>
                    <Typography
                      key={index}
                      style={{
                        borderBottom: '1px solid #C5C5C582',
                        paddingBottom: '10px',
                      }}
                    >
                      <button
                        style={checkProfileBtn}
                        onClick={() => clickProfile(value[1])}
                      >
                        {value[1]}
                      </button>
                    </Typography>
                  </Tooltip>
                );
              })}
            </>
          )}
          {props.project.team_formation === 'group' && (
            <>
              {Object.entries(props.project.member).map((value, index) => {
                return (
                  <div
                    key={index}
                    style={{
                      borderBottom: '1px solid #C5C5C582',
                      paddingBottom: '10px',
                      display: 'flex',
                      flexWrap: 'nowrap',
                      margin: '8px 0',
                    }}
                  >
                    <Typography sx={{ fontWeight: 'bolder', mr: 2 }}>
                      Group ID:
                      <span
                        style={{
                          fontSize: '1rem',
                          marginLeft: '10px',
                          fontWeight: 'normal',
                        }}
                      >
                        {value[1]}
                      </span>
                    </Typography>
                    <Button
                      size='small'
                      variant='contained'
                      onClick={() => {
                        checkApproved(index);
                      }}
                    >
                      Details
                    </Button>
                  </div>
                );
              })}
            </>
          )}
        </Box>
      )}
      {props.applicants && props.applicants.length > 0 && (
        <Box sx={{ width: '100%', mb: 1 }}>
          <h3
            style={{
              borderBottom: '1px solid #C5C5C582',
              padding: '10px',
              marginBottom: '10px',
            }}
          >
            Unapproved Applicants:
          </h3>
          <EnhancedTableToolbar
            numSelected={selected.length}
            limit={props.project.limit - props.project.member.length}
            clickApprove={clickApprove}
          />
          {alert && (
            <Alert
              severity='error'
              onClose={() => {
                setAlert(false);
              }}
              sx={{ width: '100%' }}
            >
              Project Limit Exceeded!
              <br />
              Please choose {props.project.limit -
                props.project.member.length}{' '}
              applicants.
            </Alert>
          )}
          <TableContainer>
            <Table aria-labelledby='tableTitle' size={'medium'}>
              <EnhancedTableHead
                numSelected={selected.length}
                onSelectAllClick={handleSelectAllClick}
                rowCount={props.applicants.length}
              />
              <TableBody>
                {Object.entries(props.applicants).map((row, index) => {
                  console.log('row', row);
                  const isItemSelected = isSelected(index);
                  const labelId = `enhanced-table-checkbox-${index}`;
                  return (
                    <StyledTableRow key={index}>
                      <TableCell padding='checkbox'>
                        <Checkbox
                          color='primary'
                          tabIndex={-1}
                          checked={isItemSelected}
                          onClick={(event) => handleClick(event, index)}
                          inputProps={{
                            'aria-labelledby': labelId,
                          }}
                        />
                      </TableCell>
                      <TableCell
                        component='th'
                        id={labelId}
                        scope='row'
                        align='left'
                      >
                        {index + 1}
                      </TableCell>
                      {props.project.team_formation === 'individual' && (
                        <TableCell align='left' sx={{ p: 1 }}>
                          <Typography>{row[1].mail}</Typography>
                          <Typography>
                            <strong>Match Score: </strong>
                          </Typography>
                          <Rating
                            name='match-score'
                            value={row[1].score}
                            readOnly
                            max={10}
                            precision={0.1}
                          />
                          <Button
                            size='small'
                            variant='contained'
                            sx={{ mt: 1 }}
                            onClick={() => {
                              clickMore(index);
                            }}
                          >
                            Details
                          </Button>
                        </TableCell>
                      )}
                      {props.project.team_formation === 'group' && (
                        <TableCell align='left' sx={{ p: 1 }}>
                          <Typography>
                            <strong>Name: </strong>
                          </Typography>
                          <Typography>{row[1].name}</Typography>
                          <Typography>
                            <strong>Match Score: </strong>
                          </Typography>
                          <Rating
                            name='match-score'
                            value={row[1].score}
                            readOnly
                            max={10}
                            precision={0.1}
                          />
                          <Button
                            size='small'
                            variant='contained'
                            sx={{ mt: 1 }}
                            onClick={() => {
                              clickMore(index);
                            }}
                          >
                            Details
                          </Button>
                        </TableCell>
                      )}
                    </StyledTableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
      {profile && (
        <ShowProfile
          open={openProfile}
          setOpen={setOpenProfile}
          profile={profile}
        />
      )}
      {detailData && (
        <GroupDetail
          open={openGroupDetail}
          setOpen={setOpenGroupDetail}
          data={detailData}
          type={props.project.team_formation}
        />
      )}
    </Box>
  );
};

export default ProjectApplicants;
