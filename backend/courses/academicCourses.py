from flask import request, jsonify
from courses import course_ns, addcourse_model
from flask_restx import Resource
from flask_jwt_extended import jwt_required, get_jwt_identity
from .tools import scraper
from database import db
from datetime import datetime, timedelta


@course_ns.route("/add")
class addCourses(Resource):
    @jwt_required()
    @course_ns.expect(addcourse_model)
    @course_ns.doc(security="Bearer Auth")
    def post(self):
        """
        add courses. A function for academic user.
        """
        current_user = get_jwt_identity()
        if current_user["role"] == "student":
            return {"message": "Unauthorized. Student users can create courses."}, 403

        if request.is_json:
            data = request.get_json()
            infos = scraper(2018, data["course_code"], data["course_numbers"])
            reply = []
            fail = []
            for info in infos:
                if isinstance(info, dict):
                    cid = "c" + str(
                        db["id_count"].find_one({"name": "course"})["id"]
                    ).zfill(6)
                    db["courses"].update_one(
                        {"title": info["title"]},
                        {
                            "$set": {
                                "summary": info["summary"],
                                "id": cid,
                                "keyword": info["keyword"],
                                "skill_summary": info["skill_summary"],
                                "time": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                            }
                        },
                        upsert=True,
                    )

                    db["id_count"].update_one({"name": "course"}, {"$inc": {"id": 1}})
                    reply.append(info["title"])
                else:
                    fail.append(info)
            if len(fail) != 0:
                if len(reply) == 0:
                    return {"message": f"Fail to all course(s)!."}, 400
                else:
                    failreply = ""
                    for i in fail:
                        failreply += i
                        failreply += " "
                    return {
                        "message": f"Success add {len(reply)} course(s)!Fail to add {len(fail)} course(s):{failreply}."
                    }, 207
            else:
                return {"message": f"Success add {len(reply)} course(s)!"}, 201

        return {"message": "No valid data provided."}, 400
