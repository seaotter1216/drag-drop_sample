namespace App {
    export type ProjectFormValue = {
    title: string;
    description: string;
    peopleNumber: number;
    status: ProjectStatus;
  };

  export interface ProjectValue {
    id: string;
    title: string;
    description: string;
    peopleNumber: number;
    status: ProjectStatus;
  }

  export enum ProjectStatus {
    ACTIVE,
    FINISHED,
  }
}