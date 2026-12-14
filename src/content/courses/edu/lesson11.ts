import type { ReflectionLesson } from '../../types'

/** 종강: 학기 여정과 기존 세 질문만 남긴다. wrapup 경로와 응답 키를 유지한다. */
export const lesson: ReflectionLesson = {
  "id": "11",
  "courseId": "edu",
  "order": 11,
  "title": "과학교육론을 마치며",
  "centralQuestion": "한 학기의 배움과 마이크로티칭을 돌아보며, 나는 좋은 과학 수업을 어떻게 생각하게 되었는가?",
  "objectives": [
    "이번 학기 과학교육론 수업에서 기억에 남은 배움과 소감을 정리한다.",
    "마이크로티칭을 하거나 동료의 수업을 보며 느낀 점을 돌아본다.",
    "지금 생각하는 좋은 과학 수업을 자신의 말로 표현한다."
  ],
  "layout": "reflection",
  "published": false,
  "legacyStepIds": [
    "step-open",
    "step-concepts",
    "step-module",
    "step-formative",
    "step-wrapup",
    "intro",
    "concepts",
    "activity"
  ],
  "intro": {
    "kind": "line",
    "prompt": "한 학기를 돌아보며 세 가지 질문에 편하게 답해 주세요.",
    "stimulus": {
      "id": "semester-journey",
      "format": "card",
      "label": "한 학기 돌아보기",
      "title": "우리가 함께 돌아본 과학 수업",
      "body": "첫 시간에는 좋은 과학 수업이 학생에게 무엇을 남겨야 하는지 물었습니다. 이후 과학지식이 달라질 수 있으면서도 믿을 만한 이유를 살펴보았습니다.\n\n학생은 자기 생각을 가지고 교실에 들어옵니다. 우리는 그 생각을 어떻게 알아보고, 새로운 설명으로 이어 갈지 고민했습니다. 교육과정의 성취기준을 실제 수업의 목표와 활동으로 옮기는 일도 생각했습니다.\n\n탐구는 정해진 실험 순서를 따르는 일만은 아니었습니다. 학생이 질문하고 자료를 해석할 기회가 필요했습니다. 수업 모형의 순서와 비유·모형의 한계를 따지는 이유도 여기에 있었습니다.\n\n모둠 토론에서는 한 사람의 정답보다 각자의 근거와 설명을 듣는 일을 살폈습니다. 사회적 쟁점에서는 과학적 근거와 서로 다른 가치를 함께 고려했습니다.\n\n마이크로티칭에서는 생각했던 수업을 직접 해 보고, 동료의 선택도 만났습니다. 이제 처음의 질문으로 돌아갑니다. 좋은 과학 수업에 대한 지금의 생각과 이번 학기에 남은 느낌을 세 질문에 담아 주세요."
    }
  },
  "concepts": [],
  "wrapup": {
    "title": "과학교육론을 마치며",
    "prompt": "한 학기를 돌아보며 세 가지 질문에 편하게 답해 주세요.",
    "fields": [
      {
        "key": "courseImpression",
        "kind": "longtext",
        "label": "1. 이번 학기 과학교육론 수업은 어떠셨나요?",
        "help": "기억에 남는 수업이나 토론, 새롭게 생각하게 된 점, 아쉬웠던 점 가운데 하고 싶은 이야기를 적어 주세요.",
        "required": true
      },
      {
        "key": "microteachingImpression",
        "kind": "longtext",
        "label": "2. 직접 마이크로티칭을 하거나 동료의 수업을 보면서 무엇을 느꼈나요?",
        "help": "내 수업에서 예상과 달랐던 순간이나 동료의 수업을 보며 ‘나도 저렇게 해 보고 싶다’고 느낀 순간을 하나 떠올려 보세요.",
        "required": true
      },
      {
        "key": "goodScienceLesson",
        "kind": "longtext",
        "label": "3. 내가 생각하는 좋은 과학 수업은 어떤 수업인가요?",
        "help": "첫 시간에 함께 생각했던 질문입니다. 지금의 답을 자신의 말로 한두 문장 적어 주세요.",
        "required": true
      }
    ],
    "guidance": "기억에 남는 배움과 솔직한 느낌을 적어 주세요. 생각이 달라지지 않았거나 아쉬운 점이 있어도 괜찮습니다. 정해진 정답이나 분량은 없습니다."
  }
}
