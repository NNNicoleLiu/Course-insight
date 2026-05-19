from flask import request, jsonify, session
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_restx import Resource
from database import db
from courses import course_ns, transcript_model
import re
import PyPDF2


@course_ns.route("/upload")
class uploadtranscript(Resource):
    @jwt_required()
    @course_ns.doc(security="Bearer Auth")
    @course_ns.expect(transcript_model)
    def post(self):
        current_user = get_jwt_identity()
        user = current_user["mail"]
        if "file" not in request.files:
            return {"error": "No file part"}, 400

        file = request.files["file"]
        if file.filename == "":
            return {"error": "No selected file"}, 400

        result = read_pdf(file)
        if not result:
            return {"message": "No valid courses information in this transcript! "}, 400
        data = {"course_name": result}
        # return {"1":data['course_name'][0]},200
        messages = []
        keywords = []
        skill_summary = []
        for i in range(0, len(data["course_name"])):
            title = data["course_name"][i]
            course = db["courses"].find({"title": {"$regex": title, "$options": "i"}})
            for j in course:
                message = {
                    "title": j["title"],
                    "id": j["id"],
                    "summary": j["summary"],
                    "keywords": j["keyword"],
                }
                if message not in db["UserProfile"].find_one({"mail": user})["courses"]:
                    messages.append(message)
                    for i in j["skill_summary"]:
                        skill_summary.append(i)
                    for i in j["keyword"].split(", "):
                        keywords.append(i.replace(".", ""))

        db["UserProfile"].update_one(
            {"mail": user}, {"$addToSet": {"courses": {"$each": messages}}}
        )
        db["UserProfile"].update_one(
            {"mail": user},
            {
                "$addToSet": {
                    "keywords": {"$each": keywords},
                    "skill_summary": {"$each": skill_summary},
                }
            },
        )

        return {
            "message": f"Successfully added {len(messages)} courses! Include{[i['title'] for i in messages]}"
        }, 200


def read_pdf(pdf_file):
    reader = PyPDF2.PdfReader(pdf_file)
    text = ""
    for page in reader.pages:
        text += page.extract_text()
    pattern = r"\b([A-Z]{4})\s+(\d{4})\s+[^&]*?\s+(\d+\.\d+)\s+(\d+\.\d+)\s+(\d+)"
    course_info = re.findall(pattern, text)

    passed_courses = [
        course_name + course_number
        for course_name, course_number, attempted, passed, score in course_info
        if int(score) >= 50
    ]
    return passed_courses
