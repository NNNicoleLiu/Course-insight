// developed by Nicole Liu
import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import {
  Typography,
  Button,
  Box,
  Tooltip,
  Chip,
  Rating,
  CircularProgress,
} from '@mui/material';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ProjectEdit from '../components/ProjectEdit';
import WarningModal from '../components/WarningModal';
import GroupModal from '../components/GroupModal';
import CreateGroup from '../components/CreateGroup';
import GroupDetail from '../components/GroupDetail';
import ShowProfile from '../components/ShowProfile';
import ProjectApplicants from '../components/ProjectApplicants';
import {
  getMyProjects,
  getAppliedProjects,
  getRecommend,
  getMyGroup,
  getOwnProjects,
} from './ProjectPage';
import styled from 'styled-components';
import MatchStudent from '../components/MatchStudent';

const ProjectDetail = () => {
  const [applicants, setApplicants] = React.useState(null);
  const [groups, setGroups] = React.useState([]);
  const [email, setEmail] = React.useState('');
  const [profile, setProfile] = React.useState(null);
  const role = localStorage.getItem('role');
  const Authorization = 'Bearer ' + localStorage.getItem('token');
  const pid = useParams().pid;
  const navigate = useNavigate();

  const [project, setProject] = React.useState(null);
  const [recommend, setRecommend] = React.useState(null);
  const [due, setDue] = React.useState(null);
  const [myGroup, setMyGroup] = React.useState([]);
  const [myRank, setMyRank] = React.useState(null);
  const [color, setColor] = React.useState(null);
  const [total, setTotal] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [loadingRank, setLoadingRank] = React.useState(false);
  const [type, setType] = React.useState('');
  const [checkMy, setCheckMy] = React.useState(false);
  const [checkApplied, setCheckApplied] = React.useState(false);

  const [openGroup, setOpenGroup] = React.useState(false);
  const [openCreate, setOpenCreate] = React.useState(false);
  const [openGroupDetail, setOpenGroupDetail] = React.useState(false);
  const [openProfile, setOpenProfile] = React.useState(false);
  const [openMatch, setOpenMatch] = React.useState(false);
  // for academic user to edit/delete own project
  const [openEdit, setOpenEdit] = React.useState(false);
  const [openWarning, setOpenWarning] = React.useState(false);
  const msg = React.useRef('');
  const [detailData, setDetailData] = React.useState(null);
  const [deleteKey, setDeleteKey] = React.useState('');
  const [deleteId, setDeleteId] = React.useState(null);

  const today = new Date(); // check whether due

  const getAllGroups = async () => {
    await axios
      .get('http://localhost:5000/group/getprojectgroup', {
        headers: {
          Authorization,
        },
        params: { pid },
      })
      .then((response) => {
        setGroups(response.data.groups);
      })
      .catch((err) => console.log(err));
  };

  const getGroupRank = async () => {
    setLoadingRank(true);
    await axios
      .get('http://localhost:5000/projects/getgrouprank', {
        headers: {
          Authorization,
        },
        params: { pid },
      })
      .then((response) => {
        setMyRank(response.data.rank);
        setTotal(response.data.total);
        if (response.data.rank <= project.limit) {
          setColor('green');
        } else if (
          response.data.rank <=
          project.limit + Math.floor(response.data.total - project.limit) / 2
        ) {
          setColor('#ffb74d');
        } else {
          setColor('#f44336');
        }
        setLoadingRank(false);
      })
      .catch((err) => console.log(err));
  };
  const getMyRank = async () => {
    setLoading(true);
    await axios
      .get('http://localhost:5000/projects/getrankinproject', {
        headers: {
          Authorization,
        },
        params: { pid },
      })
      .then((response) => {
        setMyRank(response.data.rank);
        setTotal(response.data.total);
        if (response.data.rank <= project.limit) {
          setColor('green');
        } else if (
          response.data.rank <=
          project.limit + Math.floor(response.data.total - project.limit) / 2
        ) {
          setColor('#ffb74d');
        } else {
          setColor('#f44336');
        }
        setLoading(false);
      })
      .catch((err) => console.log(err));
  };

  // check whether current project is my/own
  const loadMyproject = async () => {
    try {
      let response;
      if (role === 'student') {
        response = await getMyProjects(Authorization);
      } else {
        response = await getOwnProjects(Authorization);
      }
      setCheckMy(
        response['Your projects information'].some((p) => p.pid === pid)
      );
    } catch (error) {
      console.log(error);
    }
  };
  // student user check whether applied current project
  const loadApplied = async () => {
    try {
      const response = await getAppliedProjects(Authorization);
      setCheckApplied(
        response['Your projects information'].some((p) => p.pid === pid)
      );
    } catch (error) {
      console.log(error);
    }
  };
  // student user get my group
  const loadGroup = async () => {
    try {
      const response = await getMyGroup(Authorization);
      setMyGroup(response.groups);
    } catch (error) {
      console.log(error);
    }
  };

  React.useEffect(() => {
    // get project info
    const getProject = async () => {
      // console.log('get by id')
      await axios
        .get('http://localhost:5000/projects/getby', {
          headers: {
            Authorization,
          },
          params: { pid },
        })
        .then((response) => {
          // console.log('project get by id', response.data.Projects)
          setProject(response.data.Projects);
          // check whether the project is already due.
          const [date, time] = response.data.Projects.deadline.split(' ');
          const [year, month, day] = date.split('-').map(Number);
          const [hours, minutes, seconds] = time.split(':').map(Number);
          setDue(new Date(year, month - 1, day, hours, minutes, seconds));
          setType(
            response.data.Projects.team_formation === 'individual'
              ? 'Individual Project'
              : 'Group Project'
          );
        })
        .catch((err) => console.log(err));
    };
    // student user check recommend
    const loadRecommend = async () => {
      try {
        const response = await getRecommend(Authorization);
        // console.log('recommend', response)
        setRecommend(response);
        // set all the match analysis for all projects
        if (response.list) {
          setProject(response.list.find((p) => p.pid === pid));
          const [date, time] = response.list
            .find((p) => p.pid === pid)
            .deadline.split(' ');
          const [year, month, day] = date.split('-').map(Number);
          const [hours, minutes, seconds] = time.split(':').map(Number);
          setDue(new Date(year, month - 1, day, hours, minutes, seconds));
          setType(
            response.list.find((p) => p.pid === pid).team_formation ===
              'individual'
              ? 'Individual Project'
              : 'Group Project'
          );
        } else {
          getProject();
        }
      } catch (error) {
        console.log(error);
      }
    };
    // check current user email
    const getEmail = async () => {
      await axios
        .get('http://localhost:5000/profiles', {
          headers: {
            Authorization,
          },
        })
        .then((response) => {
          setEmail(response.data.mail);
        })
        .catch((err) => console.log(err));
    };
    // academic user get applicants
    const getApplicants = async () => {
      setLoading(true);
      await axios
        .get('http://localhost:5000/projects/applicatorrecommend', {
          headers: {
            Authorization,
          },
          params: { pid },
        })
        .then((response) => {
          setApplicants(response.data.list);
          setLoading(false);
        })
        .catch((err) => console.log(err));
    };
    if (role === 'academic') {
      console.log('111111');
      getProject();
      loadMyproject();
      getApplicants();
    } else if (role === 'student') {
      console.log('22222');
      loadRecommend();
      loadMyproject();
      loadApplied();
      loadGroup();
      getAllGroups();
      getEmail();
    } else {
      getProject();
    }
  }, []);

  const applyBtn = {
    width: '120px',
    height: '40px',
    borderRadius: '9px',
    border: 'none',
    backgroundColor: 'rgb(23, 116, 209)',
    fontWeight: 'bolder',
    fontSize: '16px',
    cursor: 'pointer',
    color: 'white',
  };

  const checkProfileBtn = {
    border: 'none',
    textDecoration: 'underline',
    backgroundColor: 'inherit',
    color: 'blue',
    cursor: 'pointer',
    fontSize: '1rem',
  };
  const clickProfile = (email) => {
    const checkProfile = async () => {
      await axios
        .get('http://localhost:5000/profiles/view', {
          headers: {
            Authorization,
          },
          params: { user_mail: email },
        })
        .then((response) => {
          setProfile(response.data);
        })
        .catch((err) => console.log(err));
    };
    checkProfile();
    setOpenProfile(true);
  };

  // academic user
  const clickEdit = () => {
    setOpenEdit(true);
  };
  const clickDelete = () => {
    msg.current = (
      <>
        <p style={{ color: 'red', padding: 0, margin: '6px 0' }}> WARNING: </p>
        This action is IRREVERSIBLE!!
        <br />
        Are you sure you want to delete this project?
      </>
    );
    setDeleteKey('project');
    setDeleteId(project.pid);
    setOpenWarning(true);
  };

  // student user
  const clickDeleteGroup = () => {
    msg.current = (
      <>
        <p style={{ color: 'red', padding: 0, margin: '6px 0' }}> WARNING: </p>
        This action is IRREVERSIBLE!!
        <br />
        Everyone within the group will be removed from the group and you will be
        withdrew from this project.
        <br />
        Are you sure you want to delete this group?
      </>
    );
    setDeleteKey('group');
    setDeleteId(myGroup[0].gid);
    setOpenWarning(true);
    setMyRank(null);
  };

  const clickLeave = async () => {
    await axios({
      url: 'http://localhost:5000/group/quit',
      method: 'POST',
      headers: {
        Authorization,
      },
      data: { gid: myGroup[0].gid },
    })
      .then((response) => {
        setMyGroup([]);
        getAllGroups();
        setMyRank(null);
      })
      .catch((err) => console.log(err));
  };

  const clickCreate = () => {
    setOpenCreate(true);
  };
  const clickGroupRank = () => {
    getGroupRank();
  };
  const clickMyRank = () => {
    getMyRank();
  };

  const clickMore = (index) => {
    setDetailData(groups[index]);
    setOpenGroupDetail(true);
  };
  const clickMyGroup = () => {
    setDetailData(myGroup[0]);
    setOpenGroupDetail(true);
  };

  const clickJoin = async (index) => {
    await axios({
      url: 'http://localhost:5000/group/join',
      method: 'POST',
      headers: {
        Authorization,
      },
      data: { gid: groups[index].gid },
    })
      .then((response) => {
        loadGroup();
      })
      .catch((err) => console.log(err));
  };

  // student user
  const clickWithdraw = async () => {
    const pid = project.pid;
    await axios({
      url: 'http://localhost:5000/projects/withdraw',
      method: 'POST',
      headers: {
        Authorization,
      },
      params: { pid },
    })
      .then((response) => {
        setCheckMy(false);
        setCheckApplied(false);
      })
      .catch((err) => console.log(err));
  };
  const clickApply = async () => {
    // console.log(myGroup, groupNum)
    await axios({
      url: 'http://localhost:5000/projects/apply',
      method: 'POST',
      headers: {
        Authorization,
      },
      params: { pid },
    })
      .then((response) => {
        setCheckApplied(true);
      })
      .catch((err) => console.log(err));
  };

  return (
    <>
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          m: 3,
        }}
      >
        <BackButton
          onClick={() => {
            navigate('/projects');
          }}
        >
          Back
        </BackButton>
      </Box>
      {/* student user group project guidance */}
      {role === 'student' && project && project.team_formation === 'group' && (
        <Box
          sx={{
            border: '2px dashed rgb(255, 221, 0)',
            borderRadius: '24px',
            p: 2,
            mb: 1,
            mx: 3,
          }}
        >
          <Typography variant='h6' sx={{ fontWeight: 'bolder' }}>
            <TipsAndUpdatesIcon fontSize='medium' sx={{ pt: '4px' }} />
            Tips:
          </Typography>
          <Typography>
            To apply for a Group Project,{' '}
            <strong>
              YOU NEED TO CREATE OR JOIN A GROUP UNDER THE PROJECT.{' '}
            </strong>
            When the Group Size meets the project requirement, the group will
            apply the project automatically. Leave/Detele your group will
            withdraw from the project.
            <strong>YOU CAN ONLY ENROLL IN ONE GROUP. </strong> You MUST LEAVE
            your current group to apply for other project.
          </Typography>
        </Box>
      )}

      {project && (
        <Container>
          {/* project information */}
          <ProjectContainer>
            <Typography variant='h4' sx={{ textAlign: 'center', my: 2 }}>
              {project.title}
            </Typography>
            <hr style={{ color: '#C5C5C582', margin: '20px 0' }} />
            <Typography variant='h6' sx={{ fontWeight: 'bolder' }}>
              Project Type:
              <span
                style={{
                  fontSize: '1rem',
                  marginLeft: '10px',
                  fontWeight: 'normal',
                }}
              >
                {type}
              </span>
            </Typography>
            <Typography variant='h6' sx={{ fontWeight: 'bolder' }}>
              Applicants Limit:
              <span
                style={{
                  fontSize: '1rem',
                  marginLeft: '10px',
                  fontWeight: 'normal',
                }}
              >
                {project.limit ? project.limit : 'None'}
              </span>
            </Typography>
            {project.team_formation === 'group' && (
              <Typography variant='h6' sx={{ fontWeight: 'bolder' }}>
                Group Size:
                <span
                  style={{
                    fontSize: '1rem',
                    marginLeft: '10px',
                    fontWeight: 'normal',
                  }}
                >
                  {project.min} - {project.max} persons per group
                </span>
              </Typography>
            )}
            <Typography variant='h6' sx={{ fontWeight: 'bolder' }}>
              Main Contact:
              <span
                style={{
                  fontSize: '1rem',
                  marginLeft: '10px',
                  fontWeight: 'normal',
                }}
              >
                {project.contact}
              </span>
            </Typography>
            <Typography variant='h6' sx={{ fontWeight: 'bolder' }}>
              Application Deadline:
              <span
                style={{
                  fontSize: '1rem',
                  marginLeft: '10px',
                  fontWeight: 'normal',
                }}
              >
                {project.deadline}
              </span>
            </Typography>
            <hr style={{ color: '#C5C5C582', margin: '20px 0' }} />
            <Typography variant='h6' sx={{ fontWeight: 'bolder' }}>
              Background:
            </Typography>
            {project.background.split('\n').map((value, index) => {
              return (
                <Typography key={index} sx={{ my: 1 }}>
                  {value}
                </Typography>
              );
            })}
            <Typography variant='h6' sx={{ fontWeight: 'bolder', mt: 2 }}>
              Scope:
            </Typography>
            {project.scope.split('\n').map((value, index) => {
              return (
                <Typography key={index} sx={{ my: 1 }}>
                  {value}
                </Typography>
              );
            })}
            <Typography variant='h6' sx={{ fontWeight: 'bolder', mt: 2 }}>
              Required Knowledge and Skills:
            </Typography>
            {project['Required Knowledge and skills']
              .split('\n')
              .map((value, index) => {
                return (
                  <Typography key={index} sx={{ my: 1 }}>
                    {value}
                  </Typography>
                );
              })}
            <Typography variant='h6' sx={{ fontWeight: 'bolder', mt: 2 }}>
              Expected Outcome:
            </Typography>
            {project.outcome.split('\n').map((value, index) => {
              return (
                <Typography key={index} sx={{ my: 1 }}>
                  {value}
                </Typography>
              );
            })}
          </ProjectContainer>
          {/* student user match analysis */}
          {role === 'student' && (
            <InfoGroup>
              {checkMy && (
                <Box
                  sx={{
                    border: '2px dashed rgb(47, 125, 50)',
                    py: 1,
                    px: '20px',
                    mb: 2,
                  }}
                >
                  <Typography variant='h6'>Status: Approved</Typography>
                </Box>
              )}
              {checkApplied && (
                <Box
                  sx={{
                    border: '2px dashed rgb(47, 125, 50)',
                    py: 1,
                    px: '20px',
                    mb: 2,
                  }}
                >
                  <Typography variant='h6'>Status: Applied</Typography>
                </Box>
              )}
              {project.team_formation === 'individual' && (
                <Box>
                  {checkMy && (
                    <Box sx={{ top: 0, my: 2 }}>
                      <Tooltip title='Click to Withdraw' placement='right'>
                        <button
                          type='button'
                          aria-label='withdraw'
                          style={{
                            ...applyBtn,
                            backgroundColor: 'rgb(212, 47, 47)',
                          }}
                          onClick={clickWithdraw}
                        >
                          Withdraw
                        </button>
                      </Tooltip>
                    </Box>
                  )}
                  {checkApplied && (
                    <Box
                      sx={{
                        top: 0,
                        my: 2,
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <Tooltip title='Click to Withdraw' placement='right'>
                        <button
                          type='button'
                          aria-label='withdraw'
                          style={{
                            ...applyBtn,
                            backgroundColor: 'rgb(212, 47, 47)',
                          }}
                          onClick={clickWithdraw}
                        >
                          Withdraw
                        </button>
                      </Tooltip>
                      <Box
                        sx={{
                          marginTop: '20px',
                          display: 'flex',
                          flexDirection: 'row',
                        }}
                      >
                        <button
                          type='button'
                          aria-label='applied'
                          onClick={clickMyRank}
                          style={{
                            ...applyBtn,
                            backgroundColor: 'rgb(47, 125, 50)',
                            width: '160px',
                          }}
                        >
                          Check My Rank
                        </button>
                        {myRank && color && (
                          <Typography
                            sx={{
                              fontSize: '20px',
                              m: 'auto 18px',
                              color: { color },
                            }}
                          >
                            {' '}
                            Rank: {myRank} / Total: {total}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  )}
                  {!checkMy && !checkApplied && due >= today && recommend.list && (
                    <Box sx={{ top: 0, my: 2 }}>
                      <Tooltip title='Click to Apply' placement='right'>
                        <button
                          type='button'
                          aria-label='apply'
                          style={applyBtn}
                          onClick={clickApply}
                        >
                          Apply
                        </button>
                      </Tooltip>
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          marginTop: '20px',
                        }}
                      >
                        <button
                          type='button'
                          aria-label='applied'
                          onClick={clickMyRank}
                          style={{
                            ...applyBtn,
                            backgroundColor: 'rgb(47, 125, 50)',
                            width: '160px',
                          }}
                        >
                          Check My Rank
                        </button>
                        {myRank && color && (
                          <Typography
                            sx={{
                              fontSize: '20px',
                              m: 'auto 18px',
                              color: { color },
                            }}
                          >
                            Rank: {myRank} / Total: {total}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  )}
                </Box>
              )}

              {!checkMy && !checkApplied && due >= today && !recommend.list && (
                <Box
                  sx={{
                    border: '1px dotted rgb(212, 47, 47)',
                    width: '100%',
                    borderRadius: '24px',
                    py: 1,
                    px: '20px',
                    mb: 1,
                  }}
                >
                  <Typography variant='h6' sx={{ color: 'rgb(212, 47, 47)' }}>
                    WARNING:
                  </Typography>
                  <Typography>
                    You need to add your completed courses for applicant!!
                  </Typography>
                </Box>
              )}
              {due < today && (
                <Box
                  sx={{
                    border: '1px dotted rgb(212, 47, 47)',
                    width: '100%',
                    borderRadius: '24px',
                    py: 1,
                    px: '20px',
                    mb: 1,
                  }}
                >
                  <Typography variant='h6' sx={{ color: 'rgb(212, 47, 47)' }}>
                    WARNING:
                  </Typography>
                  <Typography>This Project has already closed!!</Typography>
                </Box>
              )}
              {project && recommend && recommend.list && (
                <Box
                  sx={{
                    backgroundColor: '#FFCC0026',
                    width: '100%',
                    borderRadius: '24px',
                    mt: 1,
                    mb: 1,
                  }}
                >
                  <Typography
                    variant='h6'
                    sx={{
                      fontWeight: 'bolder',
                      textAlign: 'center',
                      backgroundColor: 'rgb(255, 221, 0)',
                      borderRadius: '24px 24px 0 0',
                      py: '6px',
                    }}
                  >
                    Match Analysis
                  </Typography>
                  <Box sx={{ p: 2, pt: 1 }}>
                    <Typography variant='h6' sx={{ fontWeight: 'bolder' }}>
                      Match Score:
                    </Typography>
                    <Rating
                      name='match-score'
                      value={project.score}
                      readOnly
                      max={10}
                      precision={0.1}
                    />
                    <Typography variant='h6' sx={{ fontWeight: 'bolder' }}>
                      Skills Match:
                    </Typography>
                    {Object.entries(
                      project['Skills that match the project']
                    ).map((value, index) => {
                      return (
                        <Typography key={index}>
                          {' '}
                          <span style={{ margin: '8px' }}>•</span>
                          {value[1]}{' '}
                        </Typography>
                      );
                    })}
                    <Typography variant='h6' sx={{ fontWeight: 'bolder' }}>
                      Skills Gap:
                    </Typography>
                    {Object.entries(project['skill gap']).map(
                      (value, index) => {
                        return (
                          <Typography key={index}>
                            {' '}
                            <span style={{ margin: '8px' }}>•</span>
                            {value[1]}{' '}
                          </Typography>
                        );
                      }
                    )}
                  </Box>
                </Box>
              )}
              {/* student user check team info */}
              {project.team_formation === 'group' && (
                <Box
                  sx={{
                    width: '100%',
                    borderRadius: '24px',
                    mt: 1,
                    mb: 2,
                  }}
                >
                  <Typography
                    variant='h6'
                    sx={{
                      fontWeight: 'bolder',
                      textAlign: 'center',
                      backgroundColor: 'rgb(23, 116, 209)',
                      borderRadius: '24px 24px 0 0',
                      color: 'white',
                      py: '6px',
                      m: 0,
                    }}
                  >
                    Groups Information
                  </Typography>
                  <Box
                    sx={{
                      border: '1px solid rgb(23, 116, 209)',
                      borderRadius: '0 0 24px 24px',
                      p: 1,
                    }}
                  >
                    {myGroup[0] && myGroup[0].target_project === pid ? (
                      <Box sx={{ border: '1px solid #C5C5C582', p: 1, mb: 1 }}>
                        <h3
                          style={{
                            borderBottom: '1px solid #C5C5C582',
                            paddingBottom: '10px',
                            marginBottom: '10px',
                          }}
                        >
                          My Group:
                        </h3>
                        <Typography sx={{ fontWeight: 'bolder' }}>
                          Group ID:
                          <span
                            style={{
                              fontSize: '1rem',
                              marginLeft: '10px',
                              fontWeight: 'normal',
                            }}
                          >
                            {myGroup[0].gid}
                          </span>
                        </Typography>
                        <Typography sx={{ fontWeight: 'bolder' }}>
                          Name:
                          <span
                            style={{
                              fontSize: '1rem',
                              marginLeft: '10px',
                              fontWeight: 'normal',
                            }}
                          >
                            {myGroup[0].name}
                          </span>
                        </Typography>
                        <Typography sx={{ fontWeight: 'bolder' }}>
                          Members:
                        </Typography>
                        {Object.entries(myGroup[0].members).map(
                          (value, index) => {
                            return (
                              <Tooltip
                                title='Click to Check Profile'
                                placement='top'
                              >
                                <Typography key={index}>
                                  <span style={{ margin: '0 6px' }}>•</span>
                                  <button
                                    style={checkProfileBtn}
                                    onClick={() => clickProfile(value[1])}
                                  >
                                    {value[1]}
                                  </button>
                                </Typography>
                              </Tooltip>
                            );
                          }
                        )}
                        <Box>
                          <Button
                            onClick={clickMyGroup}
                            size='small'
                            variant='contained'
                            sx={{ mt: 2 }}
                          >
                            Details
                          </Button>
                          {myGroup[0].leader === email ? (
                            <Button
                              variant='contained'
                              size='small'
                              color='error'
                              sx={{ ml: 2, mt: 2 }}
                              onClick={clickDeleteGroup}
                            >
                              Delete
                            </Button>
                          ) : (
                            <Button
                              variant='contained'
                              size='small'
                              color='error'
                              sx={{ ml: 2, mt: 2 }}
                              onClick={clickLeave}
                            >
                              Leave
                            </Button>
                          )}
                        </Box>
                        {myGroup[0].members.length >= project.min && !checkMy && (
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'row',
                              mt: 2,
                            }}
                          >
                            <Button
                              variant='contained'
                              onClick={clickGroupRank}
                              size='small'
                              color='success'
                            >
                              CHECK group Rank
                            </Button>
                            {loadingRank ? (
                              <CircularProgress
                                size={30}
                                sx={{
                                  ml: 2,
                                }}
                              />
                            ) : (
                              <>
                                {myRank && (
                                  <Typography
                                    sx={{ m: 'auto', mx: 2, color: { color } }}
                                  >
                                    Rank: {myRank} / Total: {total}
                                  </Typography>
                                )}
                              </>
                            )}
                          </Box>
                        )}

                        {myGroup[0].members.length <= project.max && (
                          <>
                            <div>
                              <Button
                                variant='contained'
                                onClick={() => setOpenMatch(true)}
                                sx={{ mt: 2 }}
                                size='small'
                                color='warning'
                              >
                                Match Students
                              </Button>
                            </div>
                          </>
                        )}
                      </Box>
                    ) : (
                      <Box sx={{ border: '1px solid #C5C5C582', p: 1 }}>
                        <h3
                          style={{
                            borderBottom: '1px solid #C5C5C582',
                            paddingBottom: '12px',
                            marginBottom: '10px',
                          }}
                        >
                          Groups:
                        </h3>
                        {groups.length === 0 ? (
                          <Typography
                            variant='h6'
                            sx={{ fontWeight: 'bolder', mb: 2 }}
                          >
                            No Existing Groups
                          </Typography>
                        ) : (
                          <Box sx={{ mb: 1 }}>
                            {Object.entries(groups).map((value, index) => {
                              return (
                                <div
                                  key={index}
                                  style={{
                                    borderBottom: '1px solid #C5C5C582',
                                    paddingBottom: '10px',
                                  }}
                                >
                                  <Typography sx={{ fontWeight: 'bolder' }}>
                                    Group ID:
                                    <span
                                      style={{
                                        fontSize: '1rem',
                                        marginLeft: '10px',
                                        fontWeight: 'normal',
                                      }}
                                    >
                                      {value[1].gid}
                                    </span>
                                  </Typography>
                                  <Typography sx={{ fontWeight: 'bolder' }}>
                                    Name:
                                    <span
                                      style={{
                                        fontSize: '1rem',
                                        marginLeft: '10px',
                                        fontWeight: 'normal',
                                      }}
                                    >
                                      {value[1].name}
                                    </span>
                                  </Typography>
                                  <Typography sx={{ fontWeight: 'bolder' }}>
                                    Status:
                                    <span
                                      style={{
                                        fontSize: '1rem',
                                        marginLeft: '10px',
                                        fontWeight: 'normal',
                                      }}
                                    >
                                      {value[1].status}
                                    </span>
                                  </Typography>
                                  <Typography sx={{ fontWeight: 'bolder' }}>
                                    Members:
                                  </Typography>
                                  {Object.entries(value[1].members).map(
                                    (v, idx) => {
                                      return (
                                        <Tooltip
                                          title='Click to Check Profile'
                                          placement='top'
                                        >
                                          <Typography key={idx}>
                                            <span style={{ margin: '0 6px' }}>
                                              •
                                            </span>
                                            <button
                                              style={checkProfileBtn}
                                              onClick={() => clickProfile(v[1])}
                                            >
                                              {v[1]}
                                            </button>
                                          </Typography>
                                        </Tooltip>
                                      );
                                    }
                                  )}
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
                                  {due >= today &&
                                    value[1].members.length <= project.max &&
                                    myGroup.length === 0 &&
                                    value[1].status != 'Approved' &&
                                    recommend.list && (
                                      <Button
                                        size='small'
                                        variant='contained'
                                        color='secondary'
                                        sx={{ mt: 1, ml: 2 }}
                                        onClick={() => clickJoin(index)}
                                      >
                                        join
                                      </Button>
                                    )}
                                </div>
                              );
                            })}
                          </Box>
                        )}
                      </Box>
                    )}
                    {myGroup.length === 0 && due >= today && recommend.list && (
                      <Tooltip
                        title='Click to Create a group'
                        placement='right'
                      >
                        <button
                          type='button'
                          aria-label='create group'
                          style={{
                            ...applyBtn,
                            backgroundColor: 'rgb(255, 221, 0)',
                            color: 'black',
                            margin: '10px',
                            marginBottom: '0',
                          }}
                          onClick={clickCreate}
                        >
                          Create Group
                        </button>
                      </Tooltip>
                    )}
                  </Box>
                </Box>
              )}
            </InfoGroup>
          )}
          {/* academic user edit delete */}
          {role !== 'student' && (
            <Box
              sx={{
                width: '400px',
                display: 'flex',
                flexDirection: 'column',
                mx: 2,
              }}
            >
              {(checkMy || role === 'admin') && (
                <Box
                  sx={{
                    width: '90%',
                    display: 'flex',
                    justifyContent: 'space-evenly',
                  }}
                >
                  <Tooltip title='Click to Edit' placement='top'>
                    <Chip
                      label='Edit'
                      size='large'
                      color='primary'
                      onClick={() => clickEdit('detail')}
                      icon={<EditIcon />}
                      sx={{ p: 1, fontSize: '16px' }}
                    />
                  </Tooltip>
                  <Tooltip title='Click to Delete' placement='top'>
                    <Chip
                      label='Delete'
                      size='large'
                      sx={{ p: 1, fontSize: '16px' }}
                      onClick={clickDelete}
                      icon={<DeleteIcon />}
                    />
                  </Tooltip>
                </Box>
              )}
              {role === 'academic' && (
                <Box
                  sx={{
                    width: '100%',
                    borderRadius: '24px',
                    mt: 2,
                    mb: 2,
                  }}
                >
                  <Typography
                    variant='h6'
                    sx={{
                      fontWeight: 'bolder',
                      textAlign: 'center',
                      backgroundColor: 'rgb(255, 221, 0)',
                      borderRadius: '24px 24px 0 0',
                      py: '6px',
                      m: 0,
                    }}
                  >
                    Applicants:
                  </Typography>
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
                    <>
                      {applicants &&
                      applicants.length === 0 &&
                      project.member.length === 0 ? (
                        <Box
                          sx={{
                            width: '100%',
                            borderRadius: '0 0 24px 24px',
                            border: '1px solid rgb(255, 221, 0)',
                          }}
                        >
                          <Typography
                            variant='h6'
                            sx={{ fontWeight: 'bolder', m: 2 }}
                          >
                            No Applicants.
                          </Typography>
                        </Box>
                      ) : (
                        <ProjectApplicants
                          applicants={applicants}
                          setApplicants={setApplicants}
                          project={project}
                          token={Authorization}
                        />
                      )}
                    </>
                  )}
                </Box>
              )}
            </Box>
          )}
        </Container>
      )}
      {project && (
        <ProjectEdit
          open={openEdit}
          setOpen={setOpenEdit}
          data={project}
          token={Authorization}
        />
      )}
      {deleteKey && (
        <WarningModal
          open={openWarning}
          setOpen={setOpenWarning}
          msg={msg.current}
          token={Authorization}
          id={deleteId}
          Key={deleteKey}
        />
      )}
      <GroupModal open={openGroup} setOpen={setOpenGroup} msg={msg.current} />
      <CreateGroup
        open={openCreate}
        setOpen={setOpenCreate}
        pid={pid}
        token={Authorization}
      />
      {detailData && (
        <GroupDetail
          open={openGroupDetail}
          setOpen={setOpenGroupDetail}
          data={detailData}
          type={project.team_formation}
        />
      )}
      {profile && (
        <ShowProfile
          open={openProfile}
          setOpen={setOpenProfile}
          profile={profile}
        />
      )}
      {myGroup[0] && (
        <MatchStudent
          open={openMatch}
          setOpen={setOpenMatch}
          token={Authorization}
          gid={myGroup[0].gid}
        />
      )}
    </>
  );
};

const Container = styled.div`
  display: flex;
  padding: 0 10px;
  width: 100%;

  @media (max-width: 900px) {
    flex-direction: column;
    justify-content: center;
  }
  @media (min-width: 901px) {
    flex-direction: row;
    justify-content: center;
  }
`;

const ProjectContainer = styled.div`
  display: flex;
  flex-direction: column;
  padding: 0 30px;
  overflow-y: scroll;

  @media (min-width: 1025px) {
    width: 60%;
  }
  @media (min-width: 901px) and (max-width: 1024px) {
    width: 50%;
  }
  @media (max-width: 900px) {
    width: 100%;
  }
`;

const InfoGroup = styled.div`
  padding: 20px;
  width: 400px;
  display: flex;
  flex-direction: column;
  margin: '0 16px';
`;

const BackButton = styled.button`
  background-color: rgb(23, 116, 209);
  color: white;
  font-size: 16px;
  border: none;
  border-radius: 10px;
  height: 40px;
  width: 100px;
  font-weight: bold;
  cursor: pointer;
`;

export default ProjectDetail;
