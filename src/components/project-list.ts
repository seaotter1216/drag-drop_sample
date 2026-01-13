/// <reference path="base-component.ts"/>
/// <reference path="../models/drag-drop.ts"/>
/// <reference path="../state/project-state.ts"/>
/// <reference path="../models/project.ts"/>


namespace App {
  export class ProjectList
    extends Component<HTMLDivElement, HTMLElement>
    implements DragTarget
  {
    private assignedProjects: ProjectValue[];

    constructor(private type: "active" | "finished") {
      // literal 이자 union 타입
      super("project-list", "app", `${type}-projects`, false);
      this.assignedProjects = [];

      this.configure();
      this.renderContent();
    }

    dragOverHandler(event: DragEvent): void {
      // 드래그가 허용된 요소를 판단하기 위한 로직
      // 평문만 허용, 이미지 같은것 d&d 불허
      if (event.dataTransfer && event.dataTransfer.types[0] === "text/plain") {
        // 자바스크립트에서 드래그 이벤트는 default 가 false 이다. 따라서 기본값을 방지해준다는 해당 호출이 중요하다!
        // 이게 없으면 드랍 가능한 지역이란 걸 계속 인지 못할 것
        event.preventDefault();
        const listEl = this.childElement.querySelector("ul")!;
        listEl.classList.add("droppable"); // classList 는 바닐라 js. dom 제공. droppable 속성 추가
      }
    }
    dropHandler = (event: DragEvent) => {
      const listId = event.dataTransfer!.getData("text/plain");
      projectStateManager.moveProject(
        listId,
        this.type === "active" ? ProjectStatus.ACTIVE : ProjectStatus.FINISHED
      );
    };

    dragLeaveHandler(_: DragEvent): void {
      // 지정된 요소 외에 드랍하거나 취소(롤백) 처리할 때
      const listEl = this.childElement.querySelector("ul")!;
      listEl.classList.remove("droppable"); // classList 는 바닐라 js. dom 제공. droppable 속성 추가
    }

    configure(): void {
      this.childElement.addEventListener(
        "dragover",
        this.dragOverHandler.bind(this)
      );
      this.childElement.addEventListener(
        "dragleave",
        this.dragLeaveHandler.bind(this)
      );
      this.childElement.addEventListener("drop", this.dropHandler.bind(this));
      // 실행 순서 다시 공부하자
      projectStateManager.addListener((prjs: ProjectValue[]) => {
        console.log(prjs);
        const relevantProject = prjs.filter((prj) => {
          if (this.type === "active") {
            console.log("active");
            return prj.status === ProjectStatus.ACTIVE;
          }
          console.log("finished");
          return prj.status === ProjectStatus.FINISHED;
        });
        console.log(`relevant : ${relevantProject}`);
        this.assignedProjects = relevantProject;
        this.renderProject();
      });
    }

    renderContent() {
      const listId = `${this.type}-project-list`;
      this.childElement.querySelector("ul")!.id = listId; // 중요, renderProject 에서 사용
      this.childElement.querySelector(
        "h2"
      )!.textContent = `${this.type.toUpperCase()} PROJECTS!`;
    }
    private renderProject() {
      const listElOfUl = document.getElementById(
        `${this.type}-project-list`
      ) as HTMLUListElement;
      listElOfUl.innerHTML = "";
      for (const prjItem of this.assignedProjects) {
        new ProjectItem(this.childElement.querySelector("ul")!.id, prjItem);
      }
    }
  }
}
