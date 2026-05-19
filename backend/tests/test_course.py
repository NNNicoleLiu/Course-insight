import pytest
from database import db


class TestCourse:
    mail = "test@test.com"
    password = "Aa123456"
    username = "testRegister"
    skill_summary = ["python", "java", "c++"]
    reason = "1"
    course = "COMP9020"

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

    def testGetCourses(self, client, user_token):
        response = client.get(
            "/courses/get?per_page=10",
            headers={"Authorization": f"Bearer {user_token}"},
        )
        assert len(response.json["course_list"]) == 10
        response = client.get(
            "/courses/get?per_page=20",
            headers={"Authorization": f"Bearer {user_token}"},
        )
        assert len(response.json["course_list"]) == 20
        response = client.post(
            "/courses/get/keywords",
            json={"course_name": self.course},
            headers={"Authorization": f"Bearer {user_token}"},
        )
        assert len(response.json["courses"]) == 1
        assert self.course in response.json["courses"][0]["title"]

    def testAddCourses(self, client, user_token):
        response = client.post(
            "/courses/get/keywords",
            json={"course_name": self.course},
            headers={"Authorization": f"Bearer {user_token}"},
        )
        assert len(response.json["courses"]) == 1
        cid = response.json["courses"][0]["cid"]
        response = client.get(
            "/profiles", headers={"Authorization": f"Bearer {user_token}"}
        )
        assert response.json["skill_summary"] == []
        response = client.post(
            "/courses/completed/confirm",
            json={"course_id": [cid]},
            headers={"Authorization": f"Bearer {user_token}"},
        )
        assert response.status_code == 200
        response = client.get(
            "/profiles", headers={"Authorization": f"Bearer {user_token}"}
        )
        assert response.json["skill_summary"] != []
        response = client.get(
            "/courses/completed/get", headers={"Authorization": f"Bearer {user_token}"}
        )
        assert self.course in response.json["courses"][0]["title"]
        assert response.json["courses"][0]["cid"] == cid
