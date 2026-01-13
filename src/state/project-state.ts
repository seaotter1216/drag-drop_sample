namespace App {
  type ProjectListener = (items: ProjectValue[]) => void;

  // state manager
  // singleton
  export class ProjectState {
    private listeners: ProjectListener[];
    private project: ProjectValue[];
    private static instance: ProjectState;

    private constructor() {
      this.project = [];
      this.listeners = [];
    }

    static getInstance(): ProjectState {
      if (this.instance) {
        return this.instance;
      }
      return new ProjectState();
    }

    addListener(listenerFn: ProjectListener) {
      this.listeners.push(listenerFn);
    }

    addProject(obj: ProjectFormValue) {
      const newProject: ProjectValue = {
        id: Math.random().toString(),
        title: obj.title,
        description: obj.description,
        peopleNumber: obj.peopleNumber,
        status: obj.status,
      };
      this.project.push(newProject);
      for (const listenrF of this.listeners) {
        // 함수 배열
        listenrF(this.project.slice()); // 개별 함수 실행 (원본의 복사본)
      }
    }

    removeProject(id: string) {
      this.project.filter((d) => d.id === id).pop();
    }

    moveProject(id: string, to: ProjectStatus) {
      const target = this.project.find((prj) => prj.id === id);
      if (target?.status !== to) {
        target!.status = to;
        for (const listenrF of this.listeners) {
          // 함수 배열
          listenrF(this.project.slice()); // 개별 함수 실행 (원본의 복사본)
        }
      }
    }
  }

  export const projectStateManager = ProjectState.getInstance();
}
