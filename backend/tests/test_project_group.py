import pytest
from database import db


class TestProject:
    mail = ["test1@test.com", "test2@test.com", "test3@test.com", "test4@test.com"]
    academic_mail = "test@academic.com"
    password = "Aa123456"
    username = "test"
    # skill_summary=[['frontend'],["backend","testing"],["backend","database","testing"],["backend",'frontend',"database","testing"]]
    skill_summary = ["backend", "frontend", "database", "testing"]
    skill_summary1 = [
        ["backend", "database"],
        ["backend", "database"],
        ["frontend", "testing"],
        ["frontend"],
    ]
    project_name = []
    reason = "1"
    course = "COMP9020"

    @pytest.fixture(scope="class", autouse=True)
    def setup_and_teardown(self):
        # self.cleanup()
        yield
        self.cleanup()

    def cleanup(self):
        db.UserInfo.delete_many({"mail": {"$in": self.mail}})
        db.UserProfile.delete_many({"mail": {"$in": self.mail}})
        db.id_count.update_one({"name": "user"}, {"$inc": {"id": -len(self.mail)}})
        db.Projects.delete_many({})
        db.projectApply.delete_many({})
        db.mailbox.delete_many({})
        db.cache.delete_many({})
        db.group.delete_many({})
        db.id_count.update_one(
            {"name": "project"}, {"$inc": {"id": -len(self.skill_summary)}}
        )

    @pytest.fixture(scope="class")
    def user_tokens(self, client):
        tokens = []
        response = client.post(
            "/auth/login", json={"mail": self.academic_mail, "password": self.password}
        )
        assert response.status_code == 200
        token = response.json.get("access_token")
        assert token is not None
        assert response.json.get("role") == "academic"
        tokens.append(token)
        for m in self.mail:
            response = client.post(
                "/auth/register",
                json={
                    "username": self.username,
                    "mail": m,
                    "password": self.password,
                    "passwordConfirm": self.password,
                },
            )
            assert response.status_code == 200
            token = response.json.get("access_token")
            assert token is not None
            tokens.append(token)

        yield tokens

    def testAddProject(self, client, user_tokens):
        token = user_tokens[0]
        response = client.post(
            "/projects/add",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "title": self.skill_summary,
                "background": "test",
                "scope": "graduation",
                "required_knowledge": self.skill_summary,
                "outcome": "graduation",
                "team_formation": "group",
                "limit": 5,
                "min": 1,
                "max": 4,
                "relevant_courses": [],
                "deadline": "2025-07-25 20:30",
                "Required Knowledge and skills": "test",
            },
        )
        assert response.status_code == 201
        response = client.get(
            "/projects/get", headers={"Authorization": f"Bearer {token}"}
        )
        assert len(response.json["Projects"]) == 1

    def testAddSkill(self, client, user_tokens):
        for token, skill in zip(user_tokens[1:], self.skill_summary1):
            response = client.get(
                "/profiles", headers={"Authorization": f"Bearer {token}"}
            )
            assert response.status_code == 200
            response = client.put(
                "/profiles/update",
                json={"skill_summary": skill},
                headers={"Authorization": f"Bearer {token}"},
            )
            assert response.status_code == 200
            response = client.get(
                "/profiles", headers={"Authorization": f"Bearer {token}"}
            )
            assert response.status_code == 200
            assert response.json["skill_summary"] == skill

    def testGroupRecommendUser(self, client, user_tokens):
        token = user_tokens[1]
        response = client.get(
            "/projects/get", headers={"Authorization": f"Bearer {token}"}
        )
        pid = response.json["Projects"][0]["pid"]
        assert pid
        response = client.post(
            "/group/create",
            json={"name": "test", "pid": pid, "description": "test"},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 201
        response = client.get(
            "/group/getmygroup", headers={"Authorization": f"Bearer {token}"}
        )
        gid = response.json["groups"][0]["gid"]
        response = client.post(
            "/group/match",
            query_string={"gid": gid},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 200
        students = response.json["list"]
        assert students[0]["mail"] == self.mail[2]
        assert students[1]["mail"] == self.mail[1]
        assert students[2]["mail"] == self.mail[3]
