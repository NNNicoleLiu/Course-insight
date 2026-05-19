import pytest
from database import db


class TestAuth:
    mail = "ken5@student.com"
    password = "Aa123456"
    username = "testRegister"

    @pytest.fixture(scope="class", autouse=True)
    def setup_and_teardown(self):
        # self.cleanup()
        yield
        self.cleanup()

    def cleanup(self):
        db.UserInfo.delete_many({"mail": self.mail})
        db.UserProfile.delete_many({"mail": self.mail})
        db.id_count.update_one({"name": "user"}, {"$inc": {"id": -1}})

    def test_register(self, client):
        response = client.post(
            "/auth/register",
            json={
                "username": self.username,
                "mail": self.mail,
                "password": self.password,
                "passwordConfirm": self.password,
            },
        )
        assert response.status_code == 200
        token = response.json.get("access_token")
        assert token is not None
        response = client.get("/profiles", headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 200
        assert response.json["mail"] == self.mail
        assert response.json["role"] == "student"

    def test_login_logout(self, client):
        response = client.post(
            "/auth/login", json={"mail": self.mail, "password": self.password}
        )
        assert response.status_code == 200
        token = response.json.get("access_token")
        assert token is not None
        response = client.get("/profiles", headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 200
        assert response.json["mail"] == self.mail
        assert response.json["role"] == "student"
        response = client.post(
            "/auth/logout", headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        response = client.get("/profiles", headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 401  # Unauthorized


class TestRolechange:
    admin_mail = "test@admin.com"
    mail = "ken5@student.com"
    password = "Aa123456"
    username = "testRegister"
    reason = "1"

    @pytest.fixture(scope="class", autouse=True)
    def setup_and_teardown(self):
        # self.cleanup()
        yield
        self.cleanup()

    def cleanup(self):
        db.UserInfo.delete_many({"mail": self.mail})
        db.UserProfile.delete_many({"mail": self.mail})
        db.RoleChangeApplication.delete_many({"email": self.mail})
        db.id_count.update_one({"name": "user"}, {"$inc": {"id": -1}})

    @pytest.fixture(scope="class")
    def admin_token(self, client):
        response = client.post(
            "/auth/login", json={"mail": self.admin_mail, "password": self.password}
        )
        assert response.status_code == 200
        token = response.json.get("access_token")
        assert token is not None
        yield token

    @pytest.fixture(scope="class")
    def user_token(self, client):
        response = client.post(
            "/auth/register",
            json={
                "username": self.username,
                "mail": self.mail,
                "password": self.password,
                "passwordConfirm": self.password,
            },
        )
        assert response.status_code == 200
        token = response.json.get("access_token")
        assert token is not None
        assert response.json["role"] == "student"
        yield token

    def test_rolechange(self, client, admin_token, user_token):
        response = client.get(
            "/admin/rolechange", headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 201
        assert self.mail not in [i["email"] for i in response.json["list"]]
        # apply
        response = client.post(
            "/auth/rolechange",
            headers={"Authorization": f"Bearer {user_token}"},
            json={"reason": self.reason},
        )
        assert response.status_code == 201
        response = client.get(
            "/admin/rolechange", headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 201
        assert self.mail in [i["email"] for i in response.json["list"]]
        # reject test
        response = client.post(
            "/admin/rolechanged",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"reply": "REJECTED", "message": self.reason, "applicator": self.mail},
        )
        assert response.status_code == 200
        response = client.get(
            "/admin/rolechange", headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 201
        # if reject, still in applylist
        assert self.mail in [i["email"] for i in response.json["list"]]
        # approve
        response = client.post(
            "/admin/rolechanged",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"reply": "APPROVED", "applicator": self.mail},
        )
        assert response.status_code == 200
        response = client.get(
            "/admin/rolechange", headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 201
        assert self.mail not in [i["email"] for i in response.json["list"]]
        # student login again and role was changed to academic
        response = client.post(
            "/auth/login", json={"mail": self.mail, "password": self.password}
        )
        assert response.status_code == 200
        response.json["role"] == "academic"


# def setUp(self,client):
#     response = client.post('/auth/login', json={'mail': self.mail, 'password': self.password})
#     assert response.status_code == 200
#     token = response.json.get('access_token')
#     assert token is not None
#     # print(f"Token obtained: {self.token}")
#     return token

# def test_show_profile(self,client,setUp):
#     token=setUp
#     response = client.get('/profiles', headers={'Authorization':f'Bearer {token}'})
#     assert response.status_code == 200
#     assert response.json['mail']==self.mail
