import React, { useState } from 'react';
import styled from 'styled-components';
import { addJob, getSavedJobs, getJobList } from '../../api';

const CreateJob = ({ onClose }) => {
  const [jobs, setJobs] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState(localStorage.getItem('email'));
  const [link, setLink] = useState('');
  const [workType, setWorkType] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [salary, setSalary] = useState('');
  const [skills, setSkills] = useState('');
  const [errors, setErrors] = useState({});

  const loadJobs = async () => {
    try {
      const response = await getJobList();
      setJobs(response.job_list);
    } catch (error) {
      console.error('Failed to load jobs:', error);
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

  const handleSubmit = async (event) => {
    event.preventDefault();
    const newErrors = {};
    if (!title) newErrors.title = 'Job Title is required';
    if (!company) newErrors.company = 'Company Name is required';
    if (!location) newErrors.location = 'Location is required';
    if (!description) newErrors.description = 'Description is required';
    if (!contact) newErrors.contact = 'Contact Information is required';
    if (!workType) newErrors.workType = 'Work Type is required';
    if (!experienceLevel)
      newErrors.experienceLevel = 'Experience Level is required';
    if (!salary) newErrors.salary = 'Salary is required';
    if (!skills) newErrors.skills = 'Skills are required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const jobData = {
        company_name: company,
        title,
        location,
        description,
        application_url: link,
        formatted_experience_level: experienceLevel,
        work_type: workType,
        salary,
        skills,
      };
      console.log('Job Data to be sent:', jobData);
      await addJob(jobData);
      alert('Job added successfully!');
      loadJobs();
      loadSavedJobs();
      onClose(event);
    } catch (error) {
      console.error('Error adding job:', error);
      if (error.response) {
        console.error('Error response data:', error.response.data);
      }
      alert(
        error.response?.data?.message || 'Failed to add job. Please try again.'
      );
    }
  };

  return (
    <ModalOverlay>
      <ModalContainer>
        <Form onSubmit={handleSubmit}>
          <Title>Create A New Job</Title>
          <Label>
            Job Title
            <Input
              type='text'
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setErrors({ ...errors, title: '' });
              }}
              required
            />
            {errors.title && <ErrorText>{errors.title}</ErrorText>}
          </Label>
          <Label>
            Company Name
            <Input
              type='text'
              value={company}
              onChange={(e) => {
                setCompany(e.target.value);
                setErrors({ ...errors, company: '' });
              }}
              required
            />
            {errors.company && <ErrorText>{errors.company}</ErrorText>}
          </Label>
          <Label>
            Location
            <Input
              type='text'
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setErrors({ ...errors, location: '' });
              }}
              required
            />
            {errors.location && <ErrorText>{errors.location}</ErrorText>}
          </Label>
          <Label>
            Job Description
            <Textarea
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setErrors({ ...errors, description: '' });
              }}
              required
            />
            {errors.description && <ErrorText>{errors.description}</ErrorText>}
          </Label>
          <Label>
            Contact Information
            <Input
              type='text'
              value={contact}
              onChange={(e) => {
                setContact(e.target.value);
                setErrors({ ...errors, contact: '' });
              }}
              required
            />
            {errors.contact && <ErrorText>{errors.contact}</ErrorText>}
          </Label>
          <Label>
            Link (optional)
            <Input
              type='text'
              value={link}
              onChange={(e) => setLink(e.target.value)}
            />
          </Label>
          <Label>
            Work Type
            <Input
              type='text'
              value={workType}
              onChange={(e) => {
                setWorkType(e.target.value);
                setErrors({ ...errors, workType: '' });
              }}
              required
            />
            {errors.workType && <ErrorText>{errors.workType}</ErrorText>}
          </Label>
          <Label>
            Experience Level
            <Input
              type='text'
              value={experienceLevel}
              onChange={(e) => {
                setExperienceLevel(e.target.value);
                setErrors({ ...errors, experienceLevel: '' });
              }}
              required
            />
            {errors.experienceLevel && (
              <ErrorText>{errors.experienceLevel}</ErrorText>
            )}
          </Label>
          <Label>
            Salary
            <Input
              type='text'
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
            />
          </Label>
          <Label>
            Skills
            <Input
              type='text'
              value={skills}
              onChange={(e) => {
                setSkills(e.target.value);
                setErrors({ ...errors, skills: '' });
              }}
              required
            />
            {errors.skills && <ErrorText>{errors.skills}</ErrorText>}
          </Label>
          <ButtonContainer>
            <CloseButton type='button' onClick={onClose}>
              Cancel
            </CloseButton>
            <Button type='submit'>Create</Button>
          </ButtonContainer>
        </Form>
      </ModalContainer>
    </ModalOverlay>
  );
};

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
`;

const ModalContainer = styled.div`
  background-color: #fff;
  padding: 40px;
  border-radius: 10px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  width: 760px;
  max-height: 90vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  position: relative;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
`;

const Title = styled.h1`
  margin-bottom: 20px;
  text-align: center;
`;

const Label = styled.label`
  margin-bottom: 15px;
  font-size: 18px;
  font-weight: bold;
  color: #333;
  display: flex;
  flex-direction: column;
`;

const Input = styled.input`
  width: 100%;
  padding: 10px;
  margin-top: 5px;
  border: 1px solid #ccc;
  border-radius: 5px;
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 10px;
  margin-top: 5px;
  border: 1px solid #ccc;
  border-radius: 5px;
  resize: vertical;
  min-height: 100px;
`;

const ErrorText = styled.span`
  color: red;
  font-size: 12px;
  margin-top: 5px;
`;

const ButtonContainer = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
`;

const Button = styled.button`
  background-color: orange;
  color: #fff;
  padding: 10px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
  height: 40px;
  width: 80px;

  &:hover {
    background-color: #fff;
    color: black;
    border: 1px solid orange;
  }
`;

const CloseButton = styled.button`
  background-color: #fff;
  color: black;
  padding: 10px;
  border: 1px solid #ffd700;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
  height: 40px;
  width: 80px;

  &:hover {
    background-color: orange;
    color: #fff;
  }
`;

export default CreateJob;
