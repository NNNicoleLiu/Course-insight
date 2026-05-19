import requests
from bs4 import BeautifulSoup
import re
from llm import gemini


def llmtest(information):
    response = gemini.generate_content(
        f"Give me the summary of the following course outline:{information}. It should in the format: Summary:(a summary include key skills, knowledge areas, topics .eg. ),key word:(some key words that can highly conclude about academic and will benefit for recommend system) here is a good example:## Summary:This introductory programming course focuses on Python, teaching foundational programming concepts and skills. Students will learn to design and implement programs using procedural and object-oriented programming paradigms, along with functional features.  Key areas covered include fundamental programming techniques, data structures, algorithms, debugging and testing, and simulation. The course explores applications of programming in various domains, including graphical user interfaces and animations.## Key Words:Python, programming, introductory, procedural programming, object-oriented programming, functional programming, data structures, algorithms, debugging, testing, simulation, graphical user interfaces, animations."
    )
    text = response.text
    summary_match = re.search(r"## Summary:\s*(.*?)\s*## Key Words:", text, re.DOTALL)
    if summary_match:
        summary = summary_match.group(1).strip()
    else:
        summary = "Summary not found."

    keywords_match = re.search(r"## Key Words:\s*(.*)", text, re.DOTALL)
    if keywords_match:
        keywords = keywords_match.group(1).strip()
    else:
        keywords = "Key Words not found."
    ans = {}
    ans = {"summary": summary, "keywords": keywords}
    return ans


def llmSkill2(course):
    skills = []
    response = gemini.generate_content(
        f"""Give me the skill summary of the following course summary.you should just return a list like [Python, sql, mangage, data manage, machine learning] which is top important in this course!! No more than 4 in one list!!!
                                        Don not change this format!!!!!!!!!Give me the skill summary of the following course summary:{course}. skill Summary is what i can learn from this course,you should just return a list like
                                        [Python, sql, Graph Theory, c++] ,like the lindkin style  and more specific , it is decision by you!don not return any useless words!!! NO "\n" no "" 
                                        """
    )
    text = response.text
    matches = re.findall(r"\[(.*?)\]", text)
    courses = re.split(r",\s*", matches[0])
    ans = llmtest(course)
    ans["skill_summary"] = courses
    skills.append(ans)
    return ans


def scraper(year, course_code, course_numbers, page=""):
    all_courses = []
    # couse_code='GSOE'
    for course_number in course_numbers:
        url = f"https://legacy.handbook.unsw.edu.au/postgraduate/courses/{year}/{course_code}{course_number}.html"
        response = requests.get(url)

        if response.status_code == 200:
            soup = BeautifulSoup(response.text, "html.parser")
            content_div = soup.find("div", class_="column content-col")
            if content_div:
                internal_wrapper = content_div.find(
                    "div", class_="internalContentWrapper"
                )
                if internal_wrapper:
                    h1_tag = internal_wrapper.find("h1")
                    if h1_tag:
                        course_title = h1_tag.get_text(strip=True)
                else:
                    all_courses.append(f"{course_code}{course_number}")
            else:
                all_courses.append(f"{course_code}{course_number}")

            description_header = soup.find("h2", text="Description")
            if description_header:

                description_div = description_header.find_next("div")
                if description_div:
                    description_text = description_div.get_text(strip=True)
                else:
                    all_courses.append(f"{course_code}{course_number}")

            else:
                all_courses.append(f"{course_code}{course_number}")
            re = llmSkill2(description_text)
            course_info = {
                "title": course_title,
                "summary": re["summary"],
                "keyword": re["keywords"],
                "skill_summary": re["skill_summary"],
                "year": year,
            }
            all_courses.append(course_info)

        else:
            all_courses.append(f"{course_code}{course_number}")

    return all_courses
