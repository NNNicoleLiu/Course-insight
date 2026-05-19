import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { editJob, getJobDetail } from '../../api';

const EditJob = ({ jobId, onClose }) => {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState(localStorage.getItem('email'));
  const [link, setLink] = useState('');
  const [workType, setWorkType] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [salary, setSalary] = useState('');
  const [hasEditPermission, setHasEditPermission] = useState(false);
  const [skills, setSkills] = useState('');

  useEffect(() => {
    const loadJobDetails = async () => {
      try {
        const job = await getJobDetail(jobId);
        console.log('Job Data:', job);

        setCompany(job.company_name || '');
        setTitle(job.title || '');
        setLocation(job.location || '');
        setDescription(job.description || '');
        setLink(job.application_url || '');
        setWorkType(job.work_type || '');
        setExperienceLevel(job.formatted_experience_level || '');
        setSalary(job.salary || '');
        setSkills(job.skills || '');

        const userRole = localStorage.getItem('role');
        const userEmail = localStorage.getItem('email');
        if (userRole === 'admin' || job.created_by === userEmail) {
          setHasEditPermission(true);
        } else {
          setHasEditPermission(false);
          alert('You do not have permission to edit this job.');
          onClose();
        }
      } catch (error) {
        console.error('Failed to load job details:', error);
        onClose();
      }
    };
    loadJobDetails();
  }, [jobId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (
      !title ||
      !company ||
      !location ||
      !description ||
      !contact ||
      !salary ||
      !skills
    ) {
      alert('Please fill in all required fields.');
      return;
    }

    try {
      const temp = jobId.split('/');
      jobId = temp[temp.length - 1];
      const email = localStorage.getItem('email');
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
        created_by: email,
      };

      await editJob(jobId, jobData);
      alert('Job edited successfully!');
      onClose();
    } catch (error) {
      alert(
        error.response?.data?.message || 'Failed to edit job. Please try again.'
      );
    }
  };

  if (!hasEditPermission) {
    return null;
  }

  return (
    <ModalOverlay>
      <ModalContainer>
        <Form onSubmit={handleSubmit}>
          <Title>Edit Job Details</Title>
          <Label>
            Job Title
            <Input
              type='text'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </Label>
          <Label>
            Company
            <Input
              type='text'
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
            />
          </Label>
          <Label>
            Location
            <Input
              type='text'
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
          </Label>
          <Label>
            Job Description
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </Label>
          <Label>
            Contact Information
            <Input
              type='text'
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              required
            />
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
              onChange={(e) => setWorkType(e.target.value)}
              required
            />
          </Label>
          <Label>
            Experience Level
            <Input
              type='text'
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              required
            />
          </Label>
          <Label>
            Salary
            <Input
              type='text'
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              required
            />
          </Label>
          <Label>
            Skills
            <Input
              type='text'
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              required
            />
          </Label>
          <ButtonContainer>
            <CloseButton type='button' onClick={onClose}>
              Cancel
            </CloseButton>
            <Button type='submit'>Save</Button>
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
  display: flex;
  flex-direction: column;
  position: relative;
  max-height: 90vh;
  overflow-y: auto;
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

export default EditJob;
