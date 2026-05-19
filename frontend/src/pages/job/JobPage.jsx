import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchJob from '../../components/SearchJob';
import {
  getJobList,
  deleteJob,
  saveJob,
  unSaveJob,
  getSavedJobs,
  searchJobs,
  getJobRecommendations,
  getJobDetail,
} from '../../api';
import styled from 'styled-components';
import { Tooltip, Pagination, CircularProgress, Chip } from '@mui/material';
import CreateJob from './CreateJob';
import EditJob from './EditJob';
import UnsaveIcon from '../../assets/UnsaveStar.png';
import SaveIcon from '../../assets/SaveStar.png';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const JobPage = () => {
  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [favorites, setFavorites] = useState([]);
  const [createdJobs, setCreatedJobs] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [recommendedJobsMessage, setRecommendedJobsMessage] = useState('');
  const [userRole, setUserRole] = useState(localStorage.getItem('role'));
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentJobId, setCurrentJobId] = useState(null);
  const [page, setPage] = useState(1);
  const [perPage] = useState(6);
  const [loadingRecommended, setLoadingRecommended] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const navigate = useNavigate();

  const loadJobs = async (page) => {
    try {
      const response = await getJobList(page, perPage);
      setJobs(response.job_list);
      setTotalJobs(response.total);
    } catch (error) {
      console.error('Failed to load jobs:', error);
    }
  };

  const loadSavedJobs = async () => {
    try {
      const response = await getSavedJobs();
      if (userRole === 'student') {
        setFavorites(response.saved_job_list || []);
      } else if (userRole === 'academic') {
        setCreatedJobs(response.saved_job_list || []);
      }
    } catch (error) {
      console.error('Failed to load created jobs:', error);
    }
  };

  const refreshJobs = async () => {
    loadJobs(page);
    loadSavedJobs();
    loadRecommendedJobs();
  };

  const toggleFavorite = async (jobId) => {
    try {
      if (favorites.some((favorite) => favorite.job_id === jobId)) {
        await unSaveJob(jobId);
        setFavorites(favorites.filter((favorite) => favorite.job_id !== jobId));
      } else {
        await saveJob(jobId);
        setFavorites([...favorites, jobId]);
      }
      await loadSavedJobs();
      await loadJobs(page);
    } catch (error) {
      console.error('Error saving job:', error);
    }
  };

  const loadRecommendedJobs = async () => {
    try {
      if (userRole === 'student') {
        setLoadingRecommended(true);
        const response = await getJobRecommendations();

        if (response.list && response.list.length > 0) {
          setRecommendedJobs(response.list);
          setRecommendedJobsMessage('');
        } else {
          setRecommendedJobs([]);
          setRecommendedJobsMessage(
            'You do not have any skills right now! Please add skill summary or completed courses first!'
          );
        }
        setLoadingRecommended(false);
      }
    } catch (error) {
      console.error('Failed to load recommended jobs:', error);
      setRecommendedJobs([]);
      setRecommendedJobsMessage(
        'You do not have any skills right now! Please add skill summary or completed courses first!'
      );
      setLoadingRecommended(false);
    }
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  useEffect(() => {
    async function fetchData() {
      await loadJobs(page);
      await loadSavedJobs();
      await loadRecommendedJobs();
    }
    const handleSearch = async () => {
      try {
        const response = await searchJobs(searchTerm);
        console.log('Search Response:', response);
        setSearchResult(response.Jobs);
        setTotalJobs(response.Jobs.length);
        setJobs(response.Jobs.slice(0, 6));
      } catch (error) {
        console.error('Error searching jobs:', error);
        setTotalJobs(0);
      }
    };
    if (searchTerm && page === 1) {
      handleSearch(searchTerm);
    } else if (searchTerm && page > 1) {
      setJobs(searchResult.slice((page - 1) * 6, page * 6));
    } else {
      setPage(1);
      fetchData();
    }
  }, [userRole, page, searchTerm]);

  useEffect(() => {
    if (!isCreateModalOpen) {
      refreshJobs();
    }
  }, [isCreateModalOpen]);

  const handlePageChange = (event, value) => {
    setPage(value || 1);
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await deleteJob(jobId);
        refreshJobs();
      } catch (error) {
        console.error('Error deleting job:', error);
      }
    }
  };

  const openEditModal = (jobId) => {
    setCurrentJobId(jobId);
    setIsEditModalOpen(true);
  };

  const handleJobClick = async (jobId) => {
    try {
      const jobDetail = await getJobDetail(jobId);
      navigate(`/jobs/${jobId}`, { state: { jobDetail } });
    } catch (error) {
      console.error('Failed to load job details:', error);
    }
  };

  return (
    <>
      <Header>Course Insight and Skills Alignment Platform</Header>
      <SearchJob
        placeholder='Enter Job Keywords'
        searchQuery={searchTerm}
        handleSearchChange={handleSearchChange}
      />

      <Container>
        {userRole !== 'admin' && (
          <>
            <Section>
              <SectionTitle style={{ backgroundColor: 'rgb(47, 125, 50)' }}>
                My Jobs:
                {userRole === 'academic' && (
                  <CreateButton
                    style={{ fontWeight: 'bold' }}
                    onClick={() => setIsCreateModalOpen(true)}
                  >
                    Create new job
                  </CreateButton>
                )}
              </SectionTitle>
              {userRole === 'student' ? (
                favorites && favorites.length === 0 ? (
                  <p
                    style={{
                      fontSize: '20px',
                      marginLeft: '24px',
                      marginTop: '10px',
                    }}
                  >
                    You have not added any job
                  </p>
                ) : (
                  <JobList>
                    {favorites.map((job) => (
                      <JobContainer
                        key={job.job_id}
                        onClick={() => navigate(`/jobs/${job.job_id}`)}
                      >
                        <ClickTitleContainer>
                          <JobTitle>
                            {job.job_id} - {job.title}
                          </JobTitle>
                        </ClickTitleContainer>
                      </JobContainer>
                    ))}
                  </JobList>
                )
              ) : createdJobs && createdJobs.length === 0 ? (
                <p style={{ marginLeft: '16px', marginTop: '10px' }}>
                  You haven't created any job
                </p>
              ) : (
                <JobList>
                  {createdJobs.map((job) => (
                    <JobContainer
                      style={{
                        borderBottom: '1px solid #C5C5C5',
                        paddingBottom: '4px',
                      }}
                    >
                      <ClickTitleContainer
                        style={{ border: 'none' }}
                        key={job.job_id}
                        onClick={() => handleJobClick(job.job_id)}
                      >
                        <p style={{ fontSize: '16px', marginLeft: '10px' }}>
                          {job.job_id} - {job.title}
                        </p>
                      </ClickTitleContainer>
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
                          onClick={() =>
                            openEditModal(`/jobs/edit/${job.job_id}`)
                          }
                          icon={<EditIcon />}
                          sx={{ mx: 4 }}
                        />
                        <Chip
                          label='Delete'
                          size='small'
                          onClick={() => handleDeleteJob(job.job_id)}
                          icon={<DeleteIcon />}
                        />
                      </div>
                    </JobContainer>
                  ))}
                </JobList>
              )}
            </Section>

            {userRole === 'student' && (
              <Section>
                <SectionTitle
                  style={{
                    backgroundColor: 'rgb(255, 221, 0)',
                    color: 'black',
                  }}
                >
                  Recommended Jobs:
                </SectionTitle>
                {loadingRecommended ? (
                  <LoadingContainer>
                    <CircularProgress />
                  </LoadingContainer>
                ) : recommendedJobsMessage ? (
                  <p
                    style={{
                      fontSize: '20px',
                      marginLeft: '24px',
                      marginTop: '10px',
                    }}
                  >
                    {recommendedJobsMessage}
                  </p>
                ) : (
                  <JobList>
                    {recommendedJobs.map((job) => (
                      <JobContainer
                        key={job.job_id}
                        onClick={() => handleJobClick(job.job_id)}
                      >
                        <ClickTitleContainer>
                          <JobTitle>{job.title}</JobTitle>
                        </ClickTitleContainer>
                      </JobContainer>
                    ))}
                  </JobList>
                )}
              </Section>
            )}
          </>
        )}

        <AllJobSection>
          <SectionTitle style={{ border: 'none' }}>
            <AllJobsTitle>All Jobs:</AllJobsTitle>
          </SectionTitle>
          <AllJobList>
            {jobs.map((job) => (
              <JobContainer key={job.job_id}>
                <FavoriteContainer>
                  <Tooltip title='Click to check job detail' placement='top'>
                    <JobInfoContainer
                      onClick={() => navigate(`/jobs/${job.job_id}`)}
                    >
                      <h2 style={{ fontSize: '18px', fontWeight: 'normal' }}>
                        {job.title}
                      </h2>
                      <p style={{ fontSize: '14px', color: '#444' }}>
                        {job.location}
                      </p>
                    </JobInfoContainer>
                  </Tooltip>
                  {userRole === 'student' && (
                    <FavoriteButton onClick={() => toggleFavorite(job.job_id)}>
                      <img
                        style={{
                          width: '25px',
                          height: '25px',
                          alignItems: 'center',
                          justifyItems: 'center',
                        }}
                        src={
                          favorites.some(
                            (favorite) => favorite.job_id === job.job_id
                          )
                            ? SaveIcon
                            : UnsaveIcon
                        }
                        alt='save-icon'
                      />
                    </FavoriteButton>
                  )}
                </FavoriteContainer>
              </JobContainer>
            ))}
            <PaginationContainer>
              <Pagination
                count={Math.ceil(totalJobs / perPage) || 1}
                page={page}
                onChange={handlePageChange}
                color='primary'
                showFirstButton
                showLastButton
                siblingCount={1}
                boundaryCount={1}
              />
            </PaginationContainer>
          </AllJobList>
        </AllJobSection>
      </Container>

      {isCreateModalOpen && (
        <CreateJob onClose={() => setIsCreateModalOpen(false)} />
      )}
      {isEditModalOpen && (
        <EditJob
          jobId={currentJobId}
          onClose={() => setIsEditModalOpen(false)}
        />
      )}
    </>
  );
};

const Header = styled.h1`
  font-family: monospace;
  line-height: 56px;
  margin: 30px 0;
  text-align: center;
  font-size: 36px;
`;

const Container = styled.div`
  display: flex;
  padding: 10px;
  margin: 0 auto;
  width: 100%;
  height: 65vh;
  justify-content: center;

  @media (max-width: 1420px) {
    flex-direction: column;
    align-items: center;
    width: 100%;
    height: 100%;
    margin: 20px;
  }
`;

const Section = styled.div`
  width: 360px;
  height: 55vh;
  border-radius: 20px;
  box-shadow: -6px 6px 17px 0px #00000040;
  margin: 30px 10px;

  @media (max-width: 1420px) {
    width: 360px;
    height: 55vh;
    border-radius: 20px;
    box-shadow: -6px 6px 17px 0px #00000040;
  }
`;

const AllJobSection = styled.div`
  width: 680px;
  height: 60vh;
  margin: 30px 10px;

  @media (max-width: 1420px) {
    width: 560px;
    height: 60vh;
  }
`;

const SectionTitle = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  padding: 12px 25px;
  align-items: center;
  border-radius: 20px 20px 0 0;
  color: white;
  font-size: 20px;
  font-weight: bold;
`;

const JobList = styled.ul`
  height: 86%;
  width: 100%;
  padding: 4px 16px;
  overflow-y: scroll;

  @media (max-width: 1420px) {
    height: 86%;
`;

const AllJobsTitle = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-left: 0px;
  margin-top: 0px;
  color: black;
  font-size: 20px;
  font-weight: bold;
  padding: 0 10px;
`;

const JobContainer = styled.li`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow-y: scroll;
  line-height: 1.6;
  padding: 0 2px;
`;

const ClickTitleContainer = styled.div`
  display: flex;
  flex-direction: column;
  cursor: pointer;
  width: 100%;
  word-wrap: break-word;
  white-space: normal;
  overflow-wrap: break-word;
  border-bottom: 1px solid #c5c5c5;
  padding: 4px 0;

  &:hover {
    background-color: #1876d1;
    color: white;
  }
`;

const JobTitle = styled.p`
  font-size: 18px;
  padding: 0 2px;
  word-wrap: break-word;
  white-space: normal;
  overflow-wrap: break-word;
`;

const AllJobList = styled.ul`
  height: 100%;
  width: 100%;
  padding: 4px 16px;
  overflow-y: scroll;

  @media (max-width: 1420px) {
    height: 100%;
`;

const FavoriteContainer = styled.div`
  display: flex;
  width: 100%;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  border-bottom: 1px solid #c5c5c5;

  &:hover {
    background-color: #1876d1;
    color: white;

    > * {
      background-color: #1876d1;
    }
  }
`;

const JobInfoContainer = styled.div`
  display: flex;
  flex-direction: column;
  cursor: pointer;
  width: 600px;
  margin-left: 10px;

  @media (max-width: 1420px) {
    width: 540px;
  }
`;

const CreateButton = styled.button`
  background-color: #ffd700;
  border: none;
  border-radius: 5px;
  padding: 5px 10px;
  cursor: pointer;
  font-size: 14px;
  color: black;
  margin-left: 10px;

  &:hover {
    background-color: #ffb700;
    color: white;
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  width: 140px;
  margin-top: 6px;
  margin-bottom: 5px;
  margin-left: 190px;
`;

const EditButton = styled.button`
  background-color: #ebebeb;
  border: none;
  border-radius: 10px;
  padding: 5px 10px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  color: black;
  width: 70px;

  &:hover {
    background-color: #45a049;
  }
`;

const DeleteButton = styled.button`
  background-color: #ebebeb;
  border: none;
  border-radius: 10px;
  padding: 5px 10px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  color: black;
  width: 70px;
  margin-left: 10px;

  &:hover {
    background-color: #444;
    color: white;
  }
`;

const FavoriteButton = styled.button`
  background-color: white;
  border: none;
  cursor: pointer;
  height: 26px;
  margin-top: 10px;
`;

const PaginationContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 0px;
  margin-top: 8px;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
`;

export default JobPage;
