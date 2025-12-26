import { JourneyData } from '../types/journey.types';

// 完整 Mock 数据（对应计划中的截图）
export const mockJourneyData: JourneyData = {
  nodes: [
    {
      id: "start-1",
      type: "start",
      title: "A Grade Customer Contact"
    },
    {
      id: "add-1",
      type: "addButton"
    },
    {
      id: "email-1",
      type: "email",
      label: "Email",
      title: "Email 2"
    },
    {
      id: "branch-main",
      type: "branch",
      label: "Run until",
      title: "Email Opened",
      exitConditionMet: [
        {
          id: "label-main-met",
          type: "branchLabel",
          text: "Exit condition met"
        },
        {
          id: "add-main-met-1",
          type: "addButton"
        },
        {
          id: "wait-1",
          type: "wait",
          label: "Wait",
          title: "1 week"
        },
        {
          id: "add-main-met-2",
          type: "addButton"
        },
        {
          id: "phone-1",
          type: "phone",
          label: "Create a phone call activity",
          title: "Phone call"
        },
        {
          id: "add-main-met-3",
          type: "addButton"
        }
      ],
      exitConditionNotMet: [
        {
          id: "label-main-notmet",
          type: "branchLabel",
          text: "Exit condition not met"
        },
        {
          id: "add-main-notmet-1",
          type: "addButton"
        },
        {
          id: "email-2",
          type: "email",
          label: "Email",
          title: "Email 1"
        },
        {
          id: "branch-nested",
          type: "branch",
          label: "Run until",
          title: "Email Link Clicked",
          exitConditionMet: [
            {
              id: "label-nested-met",
              type: "branchLabel",
              text: "Exit condition met"
            },
            {
              id: "add-nested-met-1",
              type: "addButton"
            },
            {
              id: "phone-2",
              type: "phone",
              label: "Create a phone call activity",
              title: "Call"
            },
            {
              id: "add-nested-met-2",
              type: "addButton"
            }
          ],
          exitConditionNotMet: [
            {
              id: "label-nested-notmet",
              type: "branchLabel",
              text: "Exit condition not met"
            },
            {
              id: "add-nested-notmet-1",
              type: "addButton"
            },
            {
              id: "task-1",
              type: "task",
              label: "Create a task activity",
              title: "Task"
            },
            {
              id: "add-nested-notmet-2",
              type: "addButton"
            }
          ]
        },
        {
          id: "add-main-notmet-3",
          type: "addButton"
        }
      ]
    },
    {
      id: "add-3",
      type: "addButton"
    },
    {
      id: "exit-1",
      type: "exit"
    }
  ]
};

