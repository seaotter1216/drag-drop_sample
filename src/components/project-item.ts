/// <reference path="base-component.ts"/>
/// <reference path="../models/drag-drop.ts"/>
/// <reference path="../models/project.ts"/>

namespace App {
  export class ProjectItem
    extends Component<HTMLUListElement, HTMLLIElement>
    implements Draggable
  {
    targetProject: ProjectValue;

    get person(): string {
      if (this.targetProject.peopleNumber === 1) {
        return `1 person`;
      }
      return `${this.targetProject.peopleNumber} people`;
    }

    get descType() {
      if (this.targetProject.description.length < 20) {
        return `SHORT DESC : ${this.targetProject.description}`;
      }
      return `NORMAL DESC : ${this.targetProject.description}`;
    }

    constructor(hostElementId: string, targetProject: ProjectValue) {
      super("single-project", hostElementId, targetProject.id);
      this.targetProject = targetProject;
      this.configure();
      this.renderContent();
    }

    dragStartHandler(event: DragEvent): void {
      event.dataTransfer?.setData("text/plain", this.targetProject.id); // id 로 저장
      event.dataTransfer!.effectAllowed = "move"; // 브라우저에게 A -> B 로 옮긴다는 의미 전달
    }
    dragEndHandler(_: DragEvent): void {
      console.log("DRAG END");
      // console.log(`drag end : ${event}`)
    }

    configure(): void {
      this.childElement.addEventListener(
        "dragstart",
        this.dragStartHandler.bind(this)
      ); // dom event 인 dragstart 를 바라보다가, 드래그되면 dragStartHandler 트리거!
      this.childElement.addEventListener(
        "dragend",
        this.dragEndHandler.bind(this)
      ); // dom event 인 dragstart 를 바라보다가, 드래그되면 dragStartHandler 트리거!
    }

    renderContent(): void {
      this.childElement.querySelector("h2")!.textContent =
        this.targetProject.title;
      this.childElement.querySelector("h3")!.textContent =
        this.person + " assigned";
      this.childElement.querySelector("p")!.textContent = this.descType;
      this.hostElement?.appendChild(this.childElement);
    }
  }
}
