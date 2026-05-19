import React from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Applicant from '../components/Applicant';
import { CircularProgress, Button, Link } from '@mui/material';
import GuideModal from '../components/GuideModal';

const Dashboard = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = React.useState([]);
  const [jobs, setJobs] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [loadingJ, setLoadingJ] = React.useState(false);
  const Authorization = 'Bearer ' + localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const [open, setOpen] = React.useState(
    localStorage.getItem('new') ? true : false
  );

  React.useEffect(() => {
    const getCourse = async () => {
      setLoading(true);
      await axios
        .get('http://localhost:5000/courses/completed/get', {
          headers: {
            Authorization,
          },
        })
        .then((response) => {
          // console.log('courses', response)
          setCourses(response.data.courses);
          setLoading(false);
        });
    };
    const getJobs = async () => {
      setLoadingJ(true);
      await axios
        .get('http://localhost:5000/jobs/save/get', {
          headers: {
            Authorization,
          },
          params: {
            page: 1,
            per_page: 10,
            bytime: -1,
          },
        })
        .then((response) => {
          // console.log('jobs', response.data)
          setLoadingJ(false);
          setJobs(response.data.saved_job_list);
        })
        .catch((err) => console.log(err));
    };
    if (role !== 'admin') {
      getCourse();
      getJobs();
    }
  }, []);

  const contentStyle = {
    width: '400px',
    height: '90%',
    border: '1px solid #C5C5C5',
    borderRadius: '20px',
    padding: '25px',
    boxShadow: '-6px 6px 17px 0px #00000040',
    margin: '30px',
    marginBottom: '0',
  };

  const titleStyle = {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottom: '1px solid #C5C5C582',
    paddingBottom: '10px',
    alignItems: 'center',
  };

  const courseListStyle = (index) => ({
    borderBottom: '1px solid #A8A8A8',
    padding: '10px 4px',
    alignItems: 'center',
    margin: 'auto',
    backgroundColor: index % 2 === 0 ? '#C5C5C582' : 'transparent',
  });

  const clickCourse = () => {
    navigate('/courses');
  };
  const clickProject = () => {
    navigate('/projects');
  };
  const clickJob = () => {
    navigate('/jobs');
  };

  const AdminDashboard = () => {
    const [list, setList] = React.useState([]);
    const [projects, setProjects] = React.useState([]);
    const [jobs, setJobs] = React.useState([]);
    const [loadingL, setLoadingL] = React.useState(false);
    const [loadingP, setLoadingP] = React.useState(false);
    const [loadingJ, setLoadingJ] = React.useState(false);
    const [open, setOpen] = React.useState(false);
    const idx = React.useRef(null);

    const clickApp = (index) => {
      setOpen(true);
      idx.current = index;
      console.log(idx.current);
    };

    React.useEffect(() => {
      const getApplicants = async () => {
        setLoadingL(true);
        await axios
          .get('http://localhost:5000/admin/rolechange', {
            headers: {
              Authorization,
            },
          })
          .then((response) => {
            // console.log('list response', response.data)
            setList(response.data.list);
            setLoadingL(false);
          })
          .catch((err) => console.log(err));
      };
      const getAllProjects = async () => {
        setLoadingP(true);
        await axios
          .get('http://localhost:5000/projects/get', {
            headers: {
              Authorization,
            },
            params: { bytime: -1 },
          })
          .then((response) => {
            // console.log('all project', response.data)
            setProjects(response.data.Projects);
            setLoadingP(false);
          })
          .catch((err) => console.log(err));
      };
      const getAllJobs = async () => {
        setLoadingJ(true);
        await axios
          .get('http://localhost:5000/jobs/get', {
            headers: {
              Authorization,
            },
            params: {
              page: 1,
              per_page: 10,
              bytime: -1,
            },
          })
          .then((response) => {
            // console.log('new jobs', response.data)
            setLoadingJ(false);
            setJobs(response.data.job_list);
          })
          .catch((err) => console.log(err));
      };
      getApplicants();
      getAllProjects();
      getAllJobs();
    }, []);

    return (
      <div
        style={{
          height: '70vh',
          display: 'flex',
          flexWrap: 'wrap',
          overflowY: 'scroll',
          justifyContent: 'center',
          margin: '30px',
          alignItems: 'center',
        }}
      >
        <div style={contentStyle}>
          <div style={titleStyle}>
            <h3>Applicants List:</h3>
          </div>
          {loadingL ? (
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
            <div style={{ width: '100%', height: '92%' }}>
              {list.length > 0 && (
                <div
                  style={{ width: '100%', height: '100%', overflowY: 'scroll' }}
                >
                  {Object.entries(list).map((value, index) => {
                    return (
                      <div
                        key={index}
                        style={{
                          height: '80px',
                          width: '100%',
                          padding: '4px 0',
                          borderBottom: '1px solid #C5C5C582',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                        }}
                      >
                        <p style={{ fontSize: '14px' }}>
                          <span
                            style={{
                              fontWeight: 'bolder',
                              paddingRight: '4px',
                            }}
                          >
                            Name:{' '}
                          </span>
                          {value[1].name}
                        </p>
                        <p style={{ fontSize: '14px' }}>
                          <span
                            style={{
                              fontWeight: 'bolder',
                              paddingRight: '4px',
                            }}
                          >
                            Email:{' '}
                          </span>
                          {value[1].email}
                        </p>
                        <div>
                          <Button
                            variant='contained'
                            size='small'
                            onClick={() => {
                              clickApp(index);
                            }}
                          >
                            Details
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {list.length === 0 && (
                <p
                  style={{
                    margin: '10px',
                    fontSize: '20px',
                    padding: '10px 0',
                    lineHeight: '1.5',
                    alignItems: 'center',
                  }}
                >
                  No unresolved application.
                </p>
              )}
            </div>
          )}
        </div>
        <div style={contentStyle}>
          <div style={titleStyle}>
            <h3>New Releasd Projects:</h3>
            <Link
              href='#'
              component='button'
              variant='body2'
              onClick={clickProject}
            >
              More Projects
            </Link>
          </div>
          {loadingP ? (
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
            <div style={{ width: '100%', height: '92%' }}>
              {projects.length > 0 && (
                <div
                  style={{ width: '100%', height: '100%', overflowY: 'scroll' }}
                >
                  {Object.entries(projects).map((value, index) => {
                    return (
                      <div key={index} style={courseListStyle(index)}>
                        <p style={{ fontSize: '15px' }}>{value[1].title}</p>
                      </div>
                    );
                  })}
                </div>
              )}
              {projects.length === 0 && (
                <p
                  style={{
                    margin: '10px',
                    fontSize: '20px',
                    padding: '10px 0',
                    lineHeight: '1.5',
                    alignItems: 'center',
                  }}
                >
                  No Projects Releasd.
                </p>
              )}
            </div>
          )}
        </div>
        <div style={contentStyle}>
          <div style={titleStyle}>
            <h3>New Releasd Jobs:</h3>
            <Link
              href='#'
              component='button'
              variant='body2'
              onClick={clickJob}
            >
              More Jobs
            </Link>
          </div>
          {loadingJ ? (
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
            <div style={{ width: '100%', height: '92%' }}>
              {jobs.length > 0 && (
                <div
                  style={{ width: '100%', height: '100%', overflowY: 'scroll' }}
                >
                  {Object.entries(jobs).map((value, index) => {
                    return (
                      <div key={index} style={courseListStyle(index)}>
                        <p style={{ fontSize: '15px' }}>{value[1].title}</p>
                      </div>
                    );
                  })}
                </div>
              )}
              {jobs.length === 0 && (
                <p
                  style={{
                    margin: '10px',
                    fontSize: '20px',
                    padding: '10px 0',
                    lineHeight: '1.5',
                    alignItems: 'center',
                  }}
                >
                  No Jobs Releasd.
                </p>
              )}
            </div>
          )}
        </div>
        {list[idx.current] && (
          <Applicant open={open} setOpen={setOpen} data={list[idx.current]} />
        )}
      </div>
    );
  };

  const AcademicDashboard = (props) => {
    // props: jobs, loadingJ
    const [projects, setProjects] = React.useState([]);
    const [loadingP, setLoadingP] = React.useState(false);

    React.useEffect(() => {
      const getProjects = async () => {
        setLoadingP(true);
        await axios
          .get('http://localhost:5000/projects/ownproject', {
            headers: {
              Authorization,
            },
            params: { bytime: -1 },
          })
          .then((response) => {
            // console.log('all project', response.data)
            setProjects(response.data['Your projects information']);
            setLoadingP(false);
          })
          .catch((err) => console.log(err));
      };
      getProjects();
    }, []);

    return (
      <>
        <div style={contentStyle}>
          <div style={titleStyle}>
            <h3>My Projects:</h3>
            <Link
              href='#'
              component='button'
              variant='body2'
              onClick={clickProject}
            >
              More Projects
            </Link>
          </div>
          {loadingP ? (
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
            <div style={{ width: '100%', height: '92%' }}>
              {projects.length > 0 && (
                <div
                  style={{ width: '100%', height: '100%', overflowY: 'scroll' }}
                >
                  {Object.entries(projects).map((value, index) => {
                    return (
                      <div key={index} style={courseListStyle(index)}>
                        <p style={{ fontSize: '15px' }}>{value[1].title}</p>
                      </div>
                    );
                  })}
                </div>
              )}
              {projects.length === 0 && (
                <p
                  style={{
                    margin: '10px',
                    fontSize: '20px',
                    padding: '10px 0',
                    lineHeight: '1.5',
                    alignItems: 'center',
                  }}
                >
                  You haven't publish any projects.
                  <Link href='#' component='button' onClick={clickProject}>
                    Add your projects now.
                  </Link>
                </p>
              )}
            </div>
          )}
        </div>
        <div style={contentStyle}>
          <div style={titleStyle}>
            <h3>My Jobs:</h3>
            <Link
              href='#'
              component='button'
              variant='body2'
              onClick={clickJob}
            >
              More Jobs
            </Link>
          </div>
          {props.loadingJ ? (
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
            <div style={{ width: '100%', height: '92%' }}>
              {props.jobs.length > 0 && (
                <div
                  style={{ width: '100%', height: '100%', overflowY: 'scroll' }}
                >
                  {Object.entries(props.jobs).map((value, index) => {
                    return (
                      <div key={index} style={courseListStyle(index)}>
                        <p style={{ fontSize: '15px' }}>{value[1].title}</p>
                      </div>
                    );
                  })}
                </div>
              )}
              {props.jobs.length === 0 && (
                <p
                  style={{
                    margin: '10px',
                    fontSize: '20px',
                    padding: '10px 0',
                    lineHeight: '1.5',
                    alignItems: 'center',
                  }}
                >
                  You haven't publish any jobs.
                  <Link href='#' component='button' onClick={clickJob}>
                    Add jobs now.
                  </Link>
                </p>
              )}
            </div>
          )}
        </div>
      </>
    );
  };

  const StudentDashboard = (props) => {
    // props: jobs, loadingJ
    const [projects, setProjects] = React.useState([]);
    const [loadingP, setLoadingP] = React.useState(false);

    React.useEffect(() => {
      const getProjects = async () => {
        setLoadingP(true);
        await axios
          .get('http://localhost:5000/projects/recommend', {
            headers: {
              Authorization,
            },
            params: { bytime: -1 },
          })
          .then((response) => {
            // console.log('recommend project', response.data)
            setProjects(response.data);
            setLoadingP(false);
          })
          .catch((err) => console.log(err));
      };
      getProjects();
    }, []);

    return (
      <>
        <div style={contentStyle}>
          <div style={titleStyle}>
            <h3>Projects Recommendation:</h3>
            <Link
              href='#'
              component='button'
              variant='body2'
              onClick={clickProject}
            >
              More Projects
            </Link>
          </div>
          {loadingP ? (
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
            <div style={{ width: '100%', height: '92%' }}>
              {projects.list && (
                <div
                  style={{ width: '100%', height: '100%', overflowY: 'scroll' }}
                >
                  {Object.entries(projects.list).map((value, index) => {
                    return (
                      <div key={index}>
                        {index < 10 && (
                          <div style={courseListStyle(index)}>
                            <p style={{ fontSize: '15px' }}>{value[1].title}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {projects.message && (
                <p
                  style={{
                    margin: '10px',
                    fontSize: '20px',
                    padding: '10px 0',
                    lineHeight: '1.5',
                    alignItems: 'center',
                  }}
                >
                  You haven't added any skills to match projects! Please add
                  skill summary or your completed courses first!
                  <br />
                  <Link href='#' component='button' onClick={clickCourse}>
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
        <div style={contentStyle}>
          <div style={titleStyle}>
            <h3>My Saved Jobs:</h3>
            <Link
              href='#'
              component='button'
              variant='body2'
              onClick={clickJob}
            >
              More Jobs
            </Link>
          </div>
          {props.loadingJ ? (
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
            <div style={{ width: '100%', height: '92%' }}>
              {props.jobs.length > 0 && (
                <div
                  style={{ width: '100%', height: '100%', overflowY: 'scroll' }}
                >
                  {Object.entries(props.jobs).map((value, index) => {
                    return (
                      <div key={index} style={courseListStyle(index)}>
                        <p style={{ fontSize: '15px' }}>{value[1].title}</p>
                      </div>
                    );
                  })}
                </div>
              )}
              {props.jobs.length === 0 && (
                <p
                  style={{
                    margin: '10px',
                    fontSize: '20px',
                    padding: '10px 0',
                    lineHeight: '1.5',
                    alignItems: 'center',
                  }}
                >
                  No saved jobs record.
                  <Link href='#' component='button' onClick={clickJob}>
                    Find your interested job here.
                  </Link>
                </p>
              )}
            </div>
          )}
        </div>
      </>
    );
  };

  return (
    <>
      <h1
        style={{
          fontFamily: 'monospace',
          lineHeight: '56px',
          margin: '30px 0',
          textAlign: 'center',
          fontSize: '36px',
        }}
      >
        Course Insight and Skills Alignment Platform
      </h1>
      {role === 'admin' && <AdminDashboard />}
      {role !== 'admin' && (
        <div
          style={{
            height: '70vh',
            maxHeight: '650px',
            display: 'flex',
            flexWrap: 'wrap',
            overflowY: 'scroll',
            justifyContent: 'center',
            marginTop: '30px',
            alignItems: 'center',
          }}
        >
          <div style={contentStyle}>
            <div style={titleStyle}>
              <h3>My Courses:</h3>
              <Link
                href='#'
                component='button'
                variant='body2'
                onClick={clickCourse}
              >
                More Courses
              </Link>
            </div>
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
              <div style={{ width: '100%', height: '92%' }}>
                {courses.length > 0 && (
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      overflowY: 'scroll',
                    }}
                  >
                    {Object.entries(courses).map((value, index) => {
                      const [name, code] = value[1].title.split(' - ');
                      return (
                        <div key={index} style={courseListStyle(index)}>
                          <p style={{ fontSize: '15px', lineHeight: '1.5' }}>
                            {code}
                          </p>
                          <p style={{ fontSize: '15px' }}>{name}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
                {courses.length === 0 && (
                  <p
                    style={{
                      margin: '10px',
                      fontSize: '20px',
                      padding: '10px 0',
                      lineHeight: '1.5',
                      alignItems: 'center',
                    }}
                  >
                    {role === 'academic' ? (
                      <p>
                        {' '}
                        Tips: You haven't added any courses for skills summary.
                      </p>
                    ) : (
                      <p>
                        {' '}
                        Tips: You haven't added any courses for skills summary
                        and project match.
                      </p>
                    )}
                    <Link href='#' component='button' onClick={clickCourse}>
                      Add your courses now.
                    </Link>
                  </p>
                )}
              </div>
            )}
          </div>
          {role === 'academic' ? (
            <AcademicDashboard jobs={jobs} loadingJ={loadingJ} />
          ) : (
            <StudentDashboard jobs={jobs} loadingJ={loadingJ} />
          )}
        </div>
      )}
      <GuideModal open={open} setOpen={setOpen} />
    </>
  );
};

export default Dashboard;
