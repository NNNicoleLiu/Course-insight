import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  deleteJob,
  saveJob,
  unSaveJob,
  getSavedJobs,
  getJobDetail,
  getJobRecommendations,
} from '../../api';
import EditJob from './EditJob';
import styled from 'styled-components';
import { Rating } from '@mui/material';

const JobDetailPage = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [job, setJob] = useState(null);
  const [matchAnalysis, setMatchAnalysis] = useState(
    location.state?.matchAnalysis || null
  );
  const [favorites, setFavorites] = useState([]);
  const [userRole, setUserRole] = useState(localStorage.getItem('role'));
  const [userEmail, setUserEmail] = useState(localStorage.getItem('email'));
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentJobId, setCurrentJobId] = useState(null);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [isRecommendedJob, setIsRecommendedJob] = useState(false);

  const loadJobDetail = async () => {
    if (!job) {
      try {
        const jobDetail = await getJobDetail(jobId);
        setJob(jobDetail);
      } catch (error) {
        console.error('Failed to load job details:', error);
      }
    }
  };

  const loadMatchAnalysis = async () => {
    try {
      const recommendations = await getJobRecommendations();
      if (recommendations.list) {
        setRecommendedJobs(recommendations.list);
        setIsRecommendedJob(
          recommendations.list.some((job) => job.job_id === jobId)
        );
        const matchedJob = recommendations.list.find(
          (recJob) => recJob.job_id === jobId
        );
        if (matchedJob) {
          setMatchAnalysis({
            score: matchedJob.score,
            matchSkills: matchedJob['Skills that match the job'],
            gapSkills: matchedJob['skill gap'],
          });
        }
      }
    } catch (error) {
      console.error('Failed to load match analysis:', error);
    }
  };

  const loadSavedJobs = async () => {
    try {
      const response = await getSavedJobs();
      setFavorites(response.saved_job_list || []);
    } catch (error) {
      console.error('Failed to load created jobs:', error);
    }
  };

  useEffect(() => {
    loadJobDetail();
    loadMatchAnalysis();
    loadSavedJobs();
  }, [jobId]);

  const handleSaveJob = async () => {
    try {
      if (favorites.some((favorite) => favorite.job_id === jobId)) {
        await unSaveJob(jobId);
        setFavorites(favorites.filter((favorite) => favorite.job_id !== jobId));
      } else {
        await saveJob(jobId);
        setFavorites([...favorites, job]);
      }
    } catch (error) {
      console.error('Error saving job:', error);
    }
  };

  const handleDeleteJob = async () => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await deleteJob(jobId);
        navigate('/jobs');
      } catch (error) {
        console.error('Error deleting job:', error);
      }
    }
  };

  const openEditModal = (jobId) => {
    setCurrentJobId(jobId);
    setIsEditModalOpen(true);
  };

  const handleJobEdited = () => {
    loadJobDetail();
    setIsEditModalOpen(false);
  };

  const handleBack = () => {
    navigate('/jobs');
  };

  if (!job) {
    return <div style={{ margin: '20px', fontSize: '20px' }}>Loading...</div>;
  }

  return (
    <>
      <div
        style={{
          position: 'sticky',
          top: 0,
          margin: '24px',
        }}
      >
        <BackButton onClick={handleBack}>Back</BackButton>
      </div>
      <Container>
        <JobDetailContainer>
          <Header>{job.title}</Header>
          {userRole === 'student' && (
            <ButtonContainer>
              <SaveButton onClick={handleSaveJob}>
                {favorites.some((favorite) => favorite.job_id === jobId)
                  ? 'Remove from Saved Jobs'
                  : 'Add to Saved Jobs'}
              </SaveButton>
            </ButtonContainer>
          )}
          {userRole === 'academic' && job.created_by === userEmail && (
            <ButtonContainer>
              <EditButton
                onClick={() => openEditModal(`/jobs/edit/${job.job_id}`)}
              >
                Edit
              </EditButton>
              <DeleteButton onClick={handleDeleteJob}>Delete</DeleteButton>
            </ButtonContainer>
          )}
          <ContentContainer>
            <DetailContainer>
              <DetailItem>
                <strong>Company Name:</strong> {job.company_name}
              </DetailItem>
              <DetailItem>
                <strong>Job Description:</strong>
                {job.description.split('\n').map((value, index) => {
                  return (
                    <p key={index} style={{ margin: '8px 0' }}>
                      {value}
                    </p>
                  );
                })}
              </DetailItem>
              <DetailItem>
                <strong>Location:</strong> {job.location}
              </DetailItem>
              <DetailItem>
                <strong>Application URL:</strong>{' '}
                <a href={job.application_url}>{job.application_url}</a>
              </DetailItem>
              <DetailItem>
                <strong>Experience Level:</strong>{' '}
                {job.formatted_experience_level}
              </DetailItem>
              <DetailItem>
                <strong>Work Type:</strong> {job.work_type}
              </DetailItem>
              <DetailItem>
                <strong>Salary:</strong> {job.salary}
              </DetailItem>
              <DetailItem>
                <strong>Skills:</strong> {job.skills.join(', ')}
              </DetailItem>
              <DetailItem>
                <strong>Posted Time:</strong> {job.time}
              </DetailItem>
            </DetailContainer>
          </ContentContainer>
        </JobDetailContainer>
        {userRole === 'student' && isRecommendedJob && (
          <MatchContainer>
            {matchAnalysis && (
              <MatchAnalysisContainer>
                <MatchTitle>
                  <MatchHeader>Match Analysis</MatchHeader>
                </MatchTitle>
                <MatchItem>
                  <p style={{ marginBottom: '4px' }}>
                    <strong>Match Score:</strong>
                  </p>
                  <Rating
                    name='read-only'
                    precision={0.1}
                    value={matchAnalysis.score / 2}
                    readOnly
                  />
                </MatchItem>
                <MatchItem>
                  <strong>Skills Match:</strong>
                  <SkillList>
                    {matchAnalysis.matchSkills &&
                      Array.isArray(matchAnalysis.matchSkills) &&
                      matchAnalysis.matchSkills.map((skill, index) => (
                        <li key={index}>{skill}</li>
                      ))}
                  </SkillList>
                </MatchItem>
                <MatchItem>
                  <strong>Skills Gap:</strong>
                  <SkillList>
                    {matchAnalysis.gapSkills &&
                      Array.isArray(matchAnalysis.gapSkills) &&
                      matchAnalysis.gapSkills.map((skill, index) => (
                        <li key={index}>{skill}</li>
                      ))}
                  </SkillList>
                </MatchItem>
              </MatchAnalysisContainer>
            )}
          </MatchContainer>
        )}
      </Container>

      {isEditModalOpen && (
        <EditJob jobId={currentJobId} onClose={handleJobEdited} />
      )}
    </>
  );
};

const Container = styled.div`
  padding: 20px;
  max-width: 1360px;
  margin: 0 auto;
  display: flex;
`;

const JobDetailContainer = styled.div`
  max-width: 900px;
  padding: 20px;
  margin: 0 auto;
  border-radius: 10px;
`;

const ContentContainer = styled.div`
  display: flex;
  justify-content: space-between;
`;

const Header = styled.h1`
  font-family: monospace;
  line-height: 56px;
  margin-bottom: 20px;
  text-align: center;
  font-size: 26px;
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

const ButtonContainer = styled.div`
  display: flex;
  justify-content: center;
  gap: 20px;
  height: 50px;
  width: 260px;
  align-items: center;
  justify-content: center;
  margin-left: 600px;

  @media (max-width: 1168px) {
    margin-left: 0;
    align-items: center;
    justify-content: center;
  }
`;

const SaveButton = styled.button`
  background-color: #ffcc01;
  color: black;
  font-size: 18px;
  border: none;
  border-radius: 5px;
  height: 40px;
  font-weight: bold;
  margin: 10px auto;
  cursor: pointer;
`;

const EditButton = styled.button`
  background-color: #4caf50;
  color: black;
  font-size: 18px;
  border: none;
  border-radius: 8px;
  height: 36px;
  width: 90px;
  font-weight: bold;
  cursor: pointer;

  &:hover {
    background-color: #45a049;
    color: white;
  }
`;

const DeleteButton = styled.button`
  background-color: #5557;
  color: black;
  font-size: 18px;
  border: none;
  border-radius: 8px;
  height: 36px;
  width: 90px;
  font-weight: bold;
  cursor: pointer;

  &:hover {
    background-color: #555;
    color: white;
  }
`;

const DetailContainer = styled.div`
  display: flex;
  flex-direction: column;
`;

const DetailItem = styled.p`
  font-size: 18px;
  margin: 10px 0;
  width: 820px;
`;

const MatchContainer = styled.div`
  background-color: #fff8e0;
  border-radius: 24px;
  padding: 20px;
  width: 380px;
  height: 100%;
  margin-left: 20px;
  margin-top: 20px;
  border: 1px solid #ccc;
`;

const MatchAnalysisContainer = styled.div`
  display: flex;
  flex-direction: column;
`;

const MatchTitle = styled.div`
  background-color: #fedd03;
  border-radius: 24px 24px 0 0;
  margin-top: -20px;
  margin-left: -20px;
  height: 50px;
  width: 380px;
`;

const MatchHeader = styled.h2`
  font-size: 22px;
  color: #333;
  margin-top: 10px;
  margin-left: 20px;
`;

const MatchItem = styled.div`
  font-size: 18px;
  margin-top: 10px;
`;

const SkillList = styled.ul`
  margin: 0;
  padding-left: 20px;
  list-style-type: disc;
`;

export default JobDetailPage;
