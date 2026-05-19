from sentence_transformers import SentenceTransformer, util
from sentence_transformers.util import cos_sim
from database import db


def groupStudentRecommend(gid):
    model_path = "paraphrase-MiniLM-L6-v2"
    model = SentenceTransformer(model_path)
    group = db["group"].find_one({"gid": gid})
    groupMembers = group["members"]
    group_keywords = []
    if len(group.get("project_required_knowledge")) == 0:
        group_keywords.append([" ", " "])
    elif len(group.get("project_required_knowledge")) == 1:
        group_keywords.append(["".join(group.get("project_required_knowledge")), ""])
    else:
        group_keywords.append(group.get("project_required_knowledge"))
    students = db["UserProfile"].find({})
    student_skills = []
    student_mail = []
    for student in students:
        if (
            student["mail"] in groupMembers
            or student["group"] != []
            or student["role"] != "student"
        ):
            continue
        student_mail.append(student["mail"])
        if len(student["keywords"]) == 0:
            student_skills.append([" ", " "])
        elif len(student["keywords"]) == 1:
            student_skills.append(["".join(student.get("keywords")), ""])
        else:
            student_skills.append(student.get("keywords"))

    embeddings1 = model.encode(group_keywords, convert_to_tensor=True)
    embeddings2 = model.encode(student_skills, convert_to_tensor=True)
    scores = cos_sim(embeddings1, embeddings2)
    result = dict()
    for i in range(0, len(student_mail)):
        result[student_mail[i]] = round(scores[0][i].item(), 2)
    sorted_projects = sorted(result.items(), key=lambda item: item[1], reverse=True)
    sorted_student = [[mail, score] for mail, score in sorted_projects]
    student_return = []
    emp = 0
    for i in sorted_student:
        mail = i[0]
        student_profile = db["UserProfile"].find_one({"mail": mail})
        emp = emp + 1
        if emp > 5:
            break
        score = i[1]
        student_skill = student_profile.get("skill_summary")
        knowledge = group.get("project_required_knowledge", [])
        skill_gap = [
            s
            for s in knowledge
            if s.lower()
            not in [u.lower() for u in student_profile.get("skill_summary")]
        ]

        required_skill = [
            s
            for s in student_profile.get("skill_summary")
            if s.lower() in [u.lower() for u in knowledge]
        ]
        r_set = set(required_skill)
        required_skill = [i for i in r_set]
        not_satisfy_skill = [i for i in student_skill if i in skill_gap]
        user_score = len(student_profile.get("skill_summary"))
        knowledge_score = len(knowledge)

        if knowledge_score == 0 or user_score == 0:
            score = 1
        if skill_gap == knowledge:
            score = 1
        else:
            skill_gap_score = round(len(required_skill) / knowledge_score, 2)
            if skill_gap:
                satisfy_score = round(len(not_satisfy_skill) / len(skill_gap), 2)
            else:
                satisfy_score = 0
            s_weight = satisfy_score * 7
            skill_gap_weight = 7 - s_weight
            if skill_gap_score > 1:
                skill_gap_score = 1
            score = round(
                i[1] * 2
                + skill_gap_score * skill_gap_weight
                + s_weight * satisfy_score
                + 1,
                2,
            )

        profile = {
            "mail": mail,
            "name": student_profile["username"],
            "score": score,
            "skill_summary": student_skill,
            "skill your group need": required_skill,
        }
        student_return.append(profile)

    sorted_return = sorted(student_return, key=lambda x: x["score"], reverse=True)
    return sorted_return
