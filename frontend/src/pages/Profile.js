// developed by Nicole Liu
import React from 'react';
import { Box, Button, Avatar, Chip, Tooltip } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import EditProfile from '../components/EditProfile';
import Promotion from '../components/Pomotion';
import EditSkills from '../components/EditSkills';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

function fileToDataUrl(file) {
  const reader = new FileReader();
  const dataUrlPromise = new Promise((resolve, reject) => {
    reader.onerror = reject;
    reader.onload = () => resolve(reader.result);
  });
  reader.readAsDataURL(file);
  return dataUrlPromise;
}

const Profile = () => {
  const [open, setOpen] = React.useState(false);
  const [apply, setApply] = React.useState(false);
  const [send, setSend] = React.useState(false);
  const [skill, setSkill] = React.useState(false);
  const [profile, setProfile] = React.useState(null);
  const inputImageRef = React.useRef(null);
  const photo = React.useRef(profile ? profile.image : '');
  const [image, setImage] = React.useState(profile ? profile.image : '');
  const navigate = useNavigate();
  React.useEffect(() => {
    setImage(profile ? profile.image : '');
  }, [profile]);

  const Authorization = 'Bearer ' + localStorage.getItem('token');
  React.useEffect(() => {
    axios
      .get('http://localhost:5000/profiles', {
        headers: {
          Authorization,
        },
      })
      .then((response) => {
        setProfile(response.data);
        localStorage.setItem('profilePhoto', response.data.image);
        localStorage.setItem('useremail', response.data.mail);
      });
  }, [Authorization]);

  const borderStyle = {
    border: '1px solid #C5C5C5',
    boxShadow: '-6px 6px 17px 0px #00000040',
  };

  const titleStyle = {
    width: '40%',
    padding: '8px',
    marginLeft: '18px',
    textAlign: 'left',
    fontSize: '18px',
    fontWeight: 'bold',
    borderBottom: '1px solid #C5C5C5',
  };
  const contentStyle = {
    width: '60%',
    padding: '8px',
    marginRight: '18px',
    textAlign: 'left',
    fontSize: '18px',
    borderBottom: '1px solid #C5C5C5',
  };

  const clickEditProfile = () => {
    setOpen(true);
  };
  const resetPsd = () => {
    navigate('/reset-password');
  };
  const clickPoromotion = () => {
    setApply(true);
  };
  const clickEditSkill = () => {
    setSkill(true);
  };
  const clickUpload = () => {
    inputImageRef.current.click();
  };

  const selectFile = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const imageURL = await fileToDataUrl(e.target.files[0]);
      setImage(imageURL);
      localStorage.setItem('profilePhoto', imageURL);
      photo.current = imageURL;
      const newData = { ...profile };
      newData.image = photo.current;
      console.log('after update', newData);
      await axios({
        url: 'http://localhost:5000/profiles/update',
        method: 'PUT',
        headers: {
          Authorization,
        },
        data: newData,
      })
        .then((response) => {
          console.log('photo updated', response);
        })
        .catch((err) => console.log(err));
    }
  };

  return (
    <div>
      <input
        type='file'
        accept='image/*'
        ref={inputImageRef}
        style={{ display: 'none' }}
        onChange={selectFile}
      />
      <Box sx={{ m: 2 }}>
        {profile && (
          <Container>
            <ImageContainer>
              <Avatar
                sx={{ width: 145, height: 145, m: '10px auto' }}
                alt='profile photo'
                src={image}
              />
              <Chip
                icon={<CloudUploadIcon />}
                color='primary'
                label='Upload Image'
                sx={{ pl: 1 }}
                onClick={clickUpload}
              />
            </ImageContainer>
            <ProfileContainer>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  backgroundColor: 'rgb(255, 221, 0)',
                }}
              >
                <h3 style={{ padding: '10px 20px' }}>Profile</h3>
                <Tooltip title='Click to edit your profile' placement='top'>
                  <Button
                    variant='contained'
                    color='info'
                    sx={{ m: '4px' }}
                    onClick={clickEditProfile}
                  >
                    Edit Profile
                  </Button>
                </Tooltip>
              </Box>
              <table style={{ width: '100%', padding: '0 20px' }}>
                <tbody style={{ width: '100%' }}>
                  <tr>
                    <th style={titleStyle}>Username</th>
                    <td style={contentStyle}>{profile.username}</td>
                  </tr>
                  <tr>
                    <th style={titleStyle}>Email</th>
                    <td style={contentStyle}>{profile.mail}</td>
                  </tr>
                  <tr>
                    <th style={titleStyle}>Password</th>
                    <td type='password' style={contentStyle}>
                      <Tooltip
                        title='Click to reset your password'
                        placement='right'
                      >
                        <Chip
                          color='primary'
                          label='Reset Password'
                          onClick={resetPsd}
                          size='small'
                        />
                      </Tooltip>
                    </td>
                  </tr>
                  <tr>
                    <th style={titleStyle}>Status</th>
                    <td style={contentStyle}>
                      {profile.role}
                      {profile.role === 'student' && !send && (
                        <Tooltip
                          title='Click to request promoted to academic user'
                          placement='right'
                        >
                          <Chip
                            color='primary'
                            label='Academic Promotion'
                            onClick={clickPoromotion}
                            sx={{ mx: 2 }}
                            size='small'
                          />
                        </Tooltip>
                      )}
                      {profile.role === 'student' && send && (
                        <Chip
                          label='Application Send'
                          sx={{ mx: 2 }}
                          size='small'
                        />
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </ProfileContainer>
          </Container>
        )}
        <Box sx={{ ...borderStyle, width: '100%', mt: 1 }}>
          <h3
            style={{
              padding: '10px',
              textAlign: 'center',
              backgroundColor: 'rgb(255, 221, 0)',
            }}
          >
            Skills
          </h3>
          <Box sx={{ p: 1, overflowY: 'scroll' }}>
            {profile && profile.skill_summary && (
              <div>
                {Object.entries(profile.skill_summary).map((value, index) => {
                  return (
                    <Chip
                      key={index}
                      label={value[1]}
                      sx={{ m: 1, p: 1, fontWeight: 'bold', fontSize: '16px' }}
                    />
                  );
                })}
              </div>
            )}
          </Box>
          <Tooltip title='Click to edit your skills' placement='right'>
            <Chip
              color='primary'
              label='Edit Skills'
              sx={{ m: 2, mt: 0 }}
              onClick={clickEditSkill}
            />
          </Tooltip>
        </Box>
      </Box>
      {profile && (
        <EditProfile
          open={open}
          setOpen={setOpen}
          data={profile}
          setData={setProfile}
          token={Authorization}
        />
      )}
      {profile && (
        <EditSkills
          open={skill}
          setOpen={setSkill}
          data={profile}
          setData={setProfile}
          token={Authorization}
        />
      )}
      {profile && (
        <Promotion
          open={apply}
          setOpen={setApply}
          data={profile.mail}
          token={Authorization}
          send={send}
          setSend={setSend}
        />
      )}
    </div>
  );
};
const Container = styled.div`
  display: flex;
  width: 100%;

  @media (min-width: 901px) {
    flex-direction: row;
  }

  @media (max-width: 900px) {
    flex-direction: column;
  }
`;

const ImageContainer = styled.div`
  border: 1px solid #c5c5c5;
  box-shadow: -6px 6px 17px 0px #00000040;
  position: relative;
  text-align: center;

  @media (min-width: 901px) {
    width: 30%;
    margin-right: 16px;
    margin-bottom: 8px;
  }

  @media (max-width: 900px) {
    width: 100%;
    margin-bottom: 16px;
  }
`;
const ProfileContainer = styled.div`
  border: 1px solid #c5c5c5;
  box-shadow: -6px 6px 17px 0px #00000040;
  margin-bottom: 8px;

  @media (min-width: 901px) {
    width: 70%;
  }

  @media (max-width: 900px) {
    width: 100%;
  }
`;

export default Profile;
