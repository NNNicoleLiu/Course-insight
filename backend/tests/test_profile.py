import pytest
from database import db


class TestProfile:
    mail = "test@test.com"
    password = "Aa123456"
    username = "testRegister"
    skill_summary = ["python", "java", "c++"]
    reason = "1"

    @pytest.fixture(scope="class", autouse=True)
    def setup_and_teardown(self):
        # self.cleanup()
        yield
        self.cleanup()

    def cleanup(self):
        db.UserInfo.delete_many({"mail": self.mail})
        db.UserProfile.delete_many({"mail": self.mail})
        db.id_count.update_one({"name": "user"}, {"$inc": {"id": -1}})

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

    def testShowProfile(self, client, user_token):
        response = client.get(
            "/profiles", headers={"Authorization": f"Bearer {user_token}"}
        )
        assert response.status_code == 200
        assert response.json["mail"] == self.mail
        assert response.json["role"] == "student"

    def testEditProfile(self, client, user_token):
        response = client.get(
            "/profiles", headers={"Authorization": f"Bearer {user_token}"}
        )
        assert response.status_code == 200
        assert response.json["mail"] == self.mail
        assert response.json["skill_summary"] == []
        response = client.put(
            "/profiles/update",
            json={"skill_summary": self.skill_summary, "username": "1"},
            headers={"Authorization": f"Bearer {user_token}"},
        )
        assert response.status_code == 200
        response = client.get(
            "/profiles", headers={"Authorization": f"Bearer {user_token}"}
        )
        assert response.status_code == 200
        assert response.json["skill_summary"] == self.skill_summary
        assert response.json["username"] == "1"
