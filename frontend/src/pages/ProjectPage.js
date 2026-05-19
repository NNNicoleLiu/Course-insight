// developed by Nicole Liu
import React from 'react';
import SearchProject from '../components/SearchBox';
import { useNavigate } from 'react-router-dom';
import {
  Tooltip,
  Pagination,
  CircularProgress,
  Link,
  Box,
  Chip,
} from '@mui/material';
import axios from 'axios';
import GroupDetail from '../components/GroupDetail';
import styled from 'styled-components';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningModal from '../components/WarningModal';
import ProjectEdit from '../components/ProjectEdit';

const getAllProjects = async (Authorization) => {
  const response = await axios.get('http://localhost:5000/projects/get', {
    headers: {
      Authorization,
    },
    params: { bytime: -1 },
  });
  return response.data;
};
// student user
export const getMyProjects = async (Authorization) => {
  const response = await axios.get('http://localhost:5000/projects/myproject', {
    headers: {
      Authorization,
    },
    params: { bytime: -1 },
  });
  return response.data;
};
export const getAppliedProjects = async (Authorization) => {
  const response = await axios.get(
    'http://localhost:5000/projects/myappliedproject',
    {
      headers: {
        Authorization,
      },
      params: { bytime: -1 },
    }
  );
  return response.data;
};

export const getRecommend = async (Authorization) => {
  const response = await axios.get('http://localhost:5000/projects/recommend', {
    headers: {
      Authorization,
    },
  });
  return response.data;
};

export const getMyGroup = async (Authorization) => {
  const response = await axios.get('http://localhost:5000/group/getmygroup', {
    headers: {
      Authorization,
    },
  });
  return response.data;
};

// academic user
export const getOwnProjects = async (Authorization) => {
  const response = await axios.get(
    'http://localhost:5000/projects/ownproject',
    {
      headers: {
        Authorization,
      },
      params: { bytime: -1 },
    }
  );
  return response.data;
};

const ProjectPage = () => {
  const [allProjects, setAllProjects] = React.useState([]); // all user
  const [myProjects, setMyprojects] = React.useState({}); //student, academic
  const [applied, setApplied] = React.useState({}); //student
  const [recommend, setRecommend] = React.useState({}); //student
  const projects = React.useRef([]);
  const [page, setPage] = React.useState(0);
  const navigate = useNavigate();
  const [hoverIdx, setHoverIdx] = React.useState({ section: '', index: null });
  const [myGroup, setMyGroup] = React.useState(null); // student
  const [openGroupDetail, setOpenGroupDetail] = React.useState(false);
  const [loadingRecommend, setLoadingRecommend] = React.useState(false);
  const [loadingAll, setLoadingAll] = React.useState(false);
  // search a project
  const [searchTerm, setSearchTerm] = React.useState('');

  const role = localStorage.getItem('role');
  const Authorization = 'Bearer ' + localStorage.getItem('token');

  const msg = (
    <>
      <p style={{ color: 'red', padding: 0, margin: '5px 0' }}> WARNING: </p>
      This action is IRREVERSIBLE!!
      <br />
      Are you sure you want to delete this project?
    </>
  );

  // academic user
  const [openEdit, setOpenEdit] = React.useState(false);
  const [openWarning, setOpenWarning] = React.useState(false);
  const [editData, setEditData] = React.useState(-1);
  const [idx, setIdx] = React.useState(-1);

  const mouseEnter = (section, index) => {
    setHoverIdx({ section, index });
  };
  const mouseLeave = () => setHoverIdx({ section: '', index: null });

  // search a project
  const filterRule = (p) =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.background.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.pid.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.scope.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.outcome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.team_formation.toLowerCase().includes(searchTerm.toLowerCase());

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  React.useEffect(() => {
    if (searchTerm) {
      projects.current = projects.current.filter(filterRule);
      setPage(Math.floor(projects.current.length / 7) + 1);
      setAllProjects(projects.current.slice(0, 7));
    } else {
      loadAllProject();
    }
  }, [searchTerm]);

  const loadAllProject = async () => {
    try {
      setLoadingAll(true);
      const response = await getAllProjects(Authorization);
      console.log('all', response.Projects);
      projects.current = response.Projects;
      setPage(Math.floor(response.Projects.length / 7) + 1);
      setAllProjects(response.Projects.slice(0, 7));
      setLoadingAll(false);
    } catch (error) {
      console.log(error);
    }
  };

  React.useEffect(() => {
    const loadMyproject = async () => {
      try {
        let response;
        if (role === 'student') {
          response = await getMyProjects(Authorization);
        } else {
          response = await getOwnProjects(Authorization);
        }
        setMyprojects(response['Your projects information']);
      } catch (error) {
        console.log(error);
      }
    };
    const loadApplied = async () => {
      try {
        const response = await getAppliedProjects(Authorization);
        setApplied(response['Your projects information']);
      } catch (error) {
        console.log(error);
      }
    };
    const loadRecommend = async () => {
      try {
        setLoadingRecommend(true);
        const response = await getRecommend(Authorization);
        setRecommend(response);
        setLoadingRecommend(false);
      } catch (error) {
        console.log(error);
      }
    };
    const loadGroup = async () => {
      try {
        const response = await getMyGroup(Authorization);
        setMyGroup(response.groups);
      } catch (error) {
        console.log(error);
      }
    };
    loadAllProject();
    if (role === 'student') {
      loadMyproject();
      loadApplied();
      loadRecommend();
      loadGroup();
    } else if (role === 'academic') {
      loadMyproject();
    }
  }, []);

  const titleStyle = {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: '12px 25px',
    alignItems: 'center',
    borderRadius: '20px 20px 0 0',
  };
  const sectionStyle = {
    width: '360px',
    height: '86%',
    border: '1px solid #C5C5C5',
    borderRadius: '20px',
    boxShadow: '-6px 6px 17px 0px #00000040',
    margin: '0 20px',
  };

  const sectionStyleHalf = {
    width: '340px',
    height: '46%',
    border: '1px solid #C5C5C5',
    borderRadius: '20px',
    boxShadow: '-6px 6px 17px 0px #00000040',
  };

  const contentStyle = (section, index) => ({
    width: '100%',
    border: 'none',
    borderBottom: '1px solid #A8A8A8',
    backgroundColor:
      hoverIdx.section === section && hoverIdx.index === index
        ? 'rgb(23, 116, 209)'
        : 'transparent',
    padding: '10px 2px',
    textAlign: 'left',
    alignItems: 'center',
    fontSize: '18px',
    cursor: 'pointer',
    color:
      hoverIdx.section === section && hoverIdx.index === index
        ? 'white'
        : 'black',
  });

  const showPage = (page) => {
    setAllProjects(projects.current.slice((page - 1) * 7, page * 7));
  };

  const clickGroup = () => {
    setOpenGroupDetail(true);
  };

  const clickDetail = (section, index) => {
    navigate(`/projects/${section[index].pid}`);
  };

  // academic user create new/edit/delete project
  const clickNew = () => {
    setOpenEdit(true);
    setEditData({});
  };
  const clickEdit = (index) => {
    setOpenEdit(true);
    setEditData(myProjects[index]);
  };
  const clickDelete = (index) => {
    setOpenWarning(true);
    setIdx(index);
  };

  return (
    <>
      <h1
        style={{
          fontFamily: 'monospace',
          lineHeight: '56px',
          margin: '30px',
          textAlign: 'center',
          fontSize: '36px',
        }}
      >
        Course Insight and Skills Alignment Platform
      </h1>
      <SearchProject
        placeholder='Enter Project Keywords'
        searchQuery={searchTerm}
        handleSearchChange={handleSearchChange}
      />
      <div
        style={{
          height: '65vh',
          width: '100%',
          display: 'flex',
          flexWrap: 'wrap',
          overflowY: 'scroll',
          marginTop: '20px',
          justifyContent: 'center',
        }}
      >
        {role === 'student' && (
          <>
            <div style={{ height: '94%' }}>
              <div
                style={{
                  ...sectionStyleHalf,
                  marginTop: '30px',
                  marginBottom: '16px',
                  color: 'white',
                }}
              >
                <div
                  style={{ ...titleStyle, backgroundColor: 'rgb(47, 125, 50)' }}
                >
                  <h3>Projects In Progress:</h3>
                </div>
                <div
                  style={{
                    padding: '4px 16px',
                    height: '74%',
                    overflowY: 'scroll',
                  }}
                >
                  {Object.entries(myProjects).map((value, index) => {
                    return (
                      <Tooltip
                        title='Click to check project detail'
                        placement='top'
                      >
                        <button
                          key={index}
                          style={contentStyle('My', index)}
                          onClick={() => clickDetail(myProjects, index)}
                          onMouseEnter={() => mouseEnter('My', index)}
                          onMouseLeave={mouseLeave}
                        >
                          {value[1].pid}: {value[1].title}
                        </button>
                      </Tooltip>
                    );
                  })}
                </div>
              </div>
              <div style={sectionStyleHalf}>
                <div
                  style={{
                    ...titleStyle,
                    backgroundColor: 'rgb(23, 116, 209)',
                    color: 'white',
                  }}
                >
                  <h3>Applied Projects:</h3>
                </div>
                <div
                  style={{
                    padding: '4px 16px',
                    height: '76%',
                    overflowY: 'scroll',
                  }}
                >
                  {Object.entries(applied).map((value, index) => {
                    return (
                      <Tooltip
                        title='Click to check project detail'
                        placement='top'
                      >
                        <button
                          key={index}
                          style={contentStyle('Applied', index)}
                          onClick={() => clickDetail(applied, index)}
                          onMouseEnter={() => mouseEnter('Applied', index)}
                          onMouseLeave={mouseLeave}
                        >
                          {value[1].pid}: {value[1].title}
                        </button>
                      </Tooltip>
                    );
                  })}
                </div>
              </div>
            </div>
            <div style={{ height: '94%' }}>
              <div
                style={{
                  ...sectionStyle,
                  height: '23%',
                  marginBottom: '16px',
                  color: 'white',
                  marginTop: '30px',
                }}
              >
                <div
                  style={{
                    ...titleStyle,
                    backgroundColor: 'rgb(23, 116, 209)',
                  }}
                >
                  <h3>My Group:</h3>
                </div>
                {myGroup && (
                  <div
                    style={{
                      padding: '4px 16px',
                      height: '82%',
                      overflowY: 'scroll',
                    }}
                  >
                    {Object.entries(myGroup).map((value, index) => {
                      return (
                        <Tooltip
                          key={index}
                          title='Check your group'
                          placement='top'
                        >
                          <button
                            key={index}
                            style={contentStyle('Group', index)}
                            onClick={clickGroup}
                            onMouseEnter={() => mouseEnter('Group', index)}
                            onMouseLeave={mouseLeave}
                          >
                            {value[1].name}
                          </button>
                        </Tooltip>
                      );
                    })}
                  </div>
                )}
              </div>
              <div
                style={{ ...sectionStyle, height: '69%', marginBottom: '0' }}
              >
                <div
                  style={{ ...titleStyle, backgroundColor: 'rgb(255, 221, 0)' }}
                >
                  <h3>Projects Recommendation:</h3>
                </div>
                {loadingRecommend ? (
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
                  <div style={{ padding: '4px 16px', height: '82%' }}>
                    {recommend.list && (
                      <div style={{ height: '100%', overflowY: 'scroll' }}>
                        {Object.entries(recommend.list).map((value, index) => {
                          return (
                            <div key={index}>
                              {index < 10 && (
                                <button
                                  style={contentStyle('Recommend', index)}
                                  onClick={() =>
                                    clickDetail(recommend.list, index)
                                  }
                                  onMouseEnter={() =>
                                    mouseEnter('Recommend', index)
                                  }
                                  onMouseLeave={mouseLeave}
                                >
                                  {value[1].pid}: {value[1].title}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {recommend.message && (
                      <p style={{ fontSize: '18px', lineHeight: '1.6' }}>
                        You do not add any skills! Please add skill summary or
                        completed courses first!
                        <br />
                        <Link
                          href='#'
                          component='button'
                          onClick={() => navigate('/courses')}
                        >
                          Add your courses here.
                        </Link>
                        <Link
                          href='#'
                          component='button'
                          onClick={() => navigate('/profile')}
                        >
                          Edit your skills here.
                        </Link>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
        {role === 'academic' && (
          <div style={{ ...sectionStyle, margin: '30px 10px', color: 'white' }}>
            <div style={{ ...titleStyle, backgroundColor: 'rgb(47, 125, 50)' }}>
              <h3>My Projects:</h3>
              <NewButton onClick={clickNew}>Add New Project</NewButton>
            </div>
            {myProjects && (
              <div
                style={{
                  height: '85%',
                  padding: '4px 16px',
                  overflowY: 'scroll',
                }}
              >
                {Object.entries(myProjects).map((value, index) => {
                  return (
                    <Box key={index} sx={contentStyle}>
                      <Tooltip
                        title='Click to check detail and applicants'
                        placement='top'
                      >
                        <Link
                          href=''
                          underline='hover'
                          sx={{ fontSize: '18px', color: 'black' }}
                          onClick={() => clickDetail(myProjects, index)}
                        >
                          {value[1].title}
                        </Link>
                      </Tooltip>
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'row',
                          justifyContent: 'flex-end',
                          marginTop: '10px',
                        }}
                      >
                        <Chip
                          label='Edit'
                          size='small'
                          color='primary'
                          onClick={() => clickEdit(index)}
                          icon={<EditIcon />}
                          sx={{ mx: 4 }}
                        />
                        <Chip
                          label='Delete'
                          size='small'
                          onClick={() => clickDelete(index)}
                          icon={<DeleteIcon />}
                        />
                      </div>
                    </Box>
                  );
                })}
              </div>
            )}
          </div>
        )}
        <AllProjectSection>
          <div style={{ ...titleStyle, border: 'none', padding: '10px' }}>
            <h3 style={{ fontSize: '20px' }}>All Projects:</h3>
          </div>
          {loadingAll ? (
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
              {Object.entries(allProjects).map((value, index) => {
                return (
                  <Tooltip
                    key={index}
                    title='Click to check detail and apply'
                    placement='top'
                  >
                    <button
                      style={{
                        ...contentStyle('All', index),
                        padding: '12px 10px',
                      }}
                      onClick={() => clickDetail(allProjects, index)}
                      onMouseEnter={() => mouseEnter('All', index)}
                      onMouseLeave={mouseLeave}
                    >
                      {value[1].pid}: {value[1].title}
                    </button>
                  </Tooltip>
                );
              })}
              {allProjects && (
                <Box sx={{ mt: 1, display: 'flex', justifyContent: 'center' }}>
                  <Pagination
                    count={page}
                    color='primary'
                    showFirstButton
                    showLastButton
                    onChange={(e, page) => {
                      showPage(page);
                    }}
                    siblingCount={1}
                    boundaryCount={1}
                  />
                </Box>
              )}
            </>
          )}
        </AllProjectSection>
      </div>
      <ProjectEdit
        open={openEdit}
        setOpen={setOpenEdit}
        data={editData}
        token={Authorization}
      />
      {myProjects && idx >= 0 && (
        <WarningModal
          open={openWarning}
          setOpen={setOpenWarning}
          msg={msg}
          token={Authorization}
          id={myProjects[idx].pid}
          Key={'project'}
        />
      )}
      {myGroup && myGroup[0] && (
        <GroupDetail
          open={openGroupDetail}
          setOpen={setOpenGroupDetail}
          data={myGroup[0]}
        />
      )}
    </>
  );
};

const NewButton = styled.button`
  background-color: #ffd700;
  border: none;
  border-radius: 5px;
  padding: 5px 10px;
  cursor: pointer;
  font-size: 14px;
  color: black;
  margin-left: 10px;
  font-weight: bold;

  &:hover {
    background-color: #ffb700;
    color: white;
  }
`;
const AllProjectSection = styled.div`
  width: 45%;
  height: 94%;
  padding: 30px 10px;

  @media (max-width: 1420px) {
    width: 80%;
    height: 60vh;
  }
`;

export default ProjectPage;
