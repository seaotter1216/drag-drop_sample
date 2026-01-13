// Code goes here!
// ProjectItem 이 구현
interface Draggable {
    dragStartHandler(event: DragEvent): void;
    dragEndHandler(event: DragEvent): void;
}

// ProjectList 가 구현
interface DragTarget {
    dragOverHandler(event: DragEvent): void; // 드래그 중 로직
    dropHandler(event: DragEvent): void // 드랍 후 데이터 후처리
    dragLeaveHandler(event: DragEvent): void // 지정된 요소 외에 드랍하거나 취소(롤백) 처리할 때
}
interface Validatable {
    target: string | number;
    required: boolean;
    maxLength?: number;
    minLength?: number;
    max?: number; // number 타입 검증시 필요
    min?: number; // number 타입 검증시 필요
}

function validate(input: Validatable): boolean {
    let result = true;
    if(input.required) {
        result = result && input.target.toString().trim().length !==0
    }
    if(input.maxLength != null && typeof input.target === 'string') {
        result = result && input.target.trim().length <= input.maxLength
    }
    if(input.minLength != null && typeof input.target === 'string') {
        result = result && input.target.trim().length >= input.minLength
    }
    if(input.max != null && typeof input.target === 'number') {
        result = result && input.target <= input.max
    }
    if(input.min != null && typeof input.target === 'number') {
        result = result && input.target >= input.min
    }
    return result
}

type ProjectFormValue = {
    title: string,
    description: string,
    peopleNumber: number,
    status: ProjectStatus
}

interface ProjectValue {
    id: string,
    title: string,
    description: string,
    peopleNumber: number,
    status: ProjectStatus
}

enum ProjectStatus {
    ACTIVE, FINISHED
}

type ProjectListener = (items: ProjectValue[]) => void;

// state manager
// singleton
class ProjectState {
    private listeners: ProjectListener[];
    private project: ProjectValue[];
    private static instance: ProjectState

    private constructor() {
        this.project = []
        this.listeners = []
    }

    static getInstance(): ProjectState{
        if(this.instance) {
            return this.instance;
        }
        return new ProjectState();
    }

    addListener(listenerFn: ProjectListener) {
        this.listeners.push(listenerFn)
    }

    addProject(obj: ProjectFormValue) {
        const newProject: ProjectValue = {
            id: Math.random().toString(),
            title: obj.title,
            description: obj.description,
            peopleNumber: obj.peopleNumber,
            status: obj.status
        }
        this.project.push(newProject)
        for(const listenrF of this.listeners) { // 함수 배열
            listenrF(this.project.slice()) // 개별 함수 실행 (원본의 복사본)
        }
    }

    removeProject(id: string) {
        this.project.filter(d => d.id === id).pop();
    }

    moveProject(id: string, to:ProjectStatus) {
        const target = this.project.find(prj => prj.id === id);
        if(target?.status !== to) {
            target!.status = to
            for(const listenrF of this.listeners) { // 함수 배열
            listenrF(this.project.slice()) // 개별 함수 실행 (원본의 복사본)
        }
        }
        
    }
}

const projectStateManager = ProjectState.getInstance();

abstract class Component<T extends HTMLElement, U extends HTMLElement> {
    private templateElement: HTMLTemplateElement;
    protected hostElement: T;
    childElement: U;

    constructor(templateId: string, hostElementId:string, elementId?: string, insertAsStart?:boolean) {
        this.templateElement = <HTMLTemplateElement>document.getElementById(templateId);
        this.hostElement = document.getElementById(hostElementId) as T;
        const importedNode = document.importNode(this.templateElement.content, true);
        this.childElement = <U>importedNode.firstElementChild;
        if(elementId) {
            this.childElement.id =  elementId;
        }

        this.attach(insertAsStart);
    }

    attach(insertAsStart?: boolean) {
        this.hostElement.insertAdjacentElement(insertAsStart? 'afterbegin' : 'beforeend', this.childElement);
    }

    abstract configure(): void;
    abstract renderContent(): void;
}
class ProjectItem extends Component<HTMLUListElement, HTMLLIElement> implements Draggable{

    targetProject: ProjectValue;

    get person(): string {
        if(this.targetProject.peopleNumber === 1) {
            return `1 person`;
        }
        return `${this.targetProject.peopleNumber} people`
    }

    get descType() {
        if(this.targetProject.description.length < 20) {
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
        event.dataTransfer?.setData('text/plain', this.targetProject.id); // id 로 저장
        event.dataTransfer!.effectAllowed = 'move'; // 브라우저에게 A -> B 로 옮긴다는 의미 전달 
    }
    dragEndHandler(_: DragEvent): void {
        console.log("DRAG END");
        // console.log(`drag end : ${event}`)
    }

    configure(): void {
        this.childElement.addEventListener('dragstart', this.dragStartHandler.bind(this)) // dom event 인 dragstart 를 바라보다가, 드래그되면 dragStartHandler 트리거!
        this.childElement.addEventListener('dragend', this.dragEndHandler.bind(this)) // dom event 인 dragstart 를 바라보다가, 드래그되면 dragStartHandler 트리거!
    }

    renderContent(): void {
        this.childElement.querySelector('h2')!.textContent = this.targetProject.title;
        this.childElement.querySelector('h3')!.textContent = this.person + " assigned";
        this.childElement.querySelector('p')!.textContent = this.descType;
        this.hostElement?.appendChild(this.childElement);
    }
}
class ProjectList extends Component<HTMLDivElement, HTMLElement> implements DragTarget {

    private assignedProjects: ProjectValue[];

    constructor(private type: 'active'|'finished') { // literal 이자 union 타입
        super("project-list", "app", `${type}-projects`, false);
        this.assignedProjects = [];

        this.configure();
        this.renderContent();
    }

    dragOverHandler(event: DragEvent): void {
        // 드래그가 허용된 요소를 판단하기 위한 로직
        // 평문만 허용, 이미지 같은것 d&d 불허
        if(event.dataTransfer && event.dataTransfer.types[0] === 'text/plain') {
            // 자바스크립트에서 드래그 이벤트는 default 가 false 이다. 따라서 기본값을 방지해준다는 해당 호출이 중요하다!
            // 이게 없으면 드랍 가능한 지역이란 걸 계속 인지 못할 것 
            event.preventDefault(); 
            const listEl = this.childElement.querySelector("ul")!;
            listEl.classList.add("droppable"); // classList 는 바닐라 js. dom 제공. droppable 속성 추가
        }
        
    }
    dropHandler = (event: DragEvent) => {
        const listId = event.dataTransfer!.getData('text/plain');
        projectStateManager.moveProject(listId, this.type === 'active' ? ProjectStatus.ACTIVE : ProjectStatus.FINISHED);
    }

    dragLeaveHandler(_: DragEvent): void { // 지정된 요소 외에 드랍하거나 취소(롤백) 처리할 때
        const listEl = this.childElement.querySelector("ul")!;
        listEl.classList.remove("droppable"); // classList 는 바닐라 js. dom 제공. droppable 속성 추가
    }

    configure(): void {
        this.childElement.addEventListener('dragover', this.dragOverHandler.bind(this));
        this.childElement.addEventListener('dragleave', this.dragLeaveHandler.bind(this));
        this.childElement.addEventListener('drop', this.dropHandler.bind(this));
        // 실행 순서 다시 공부하자
        projectStateManager.addListener((prjs: ProjectValue[]) => {
            console.log(prjs);
            const relevantProject = prjs.filter(prj => {
                if(this.type === 'active') {
                    console.log('active');
                    return prj.status === ProjectStatus.ACTIVE;
                }
                console.log('finished');
                return prj.status === ProjectStatus.FINISHED;
            })
            console.log(`relevant : ${relevantProject}`);
            this.assignedProjects = relevantProject;
            this.renderProject();
        })
    }

    renderContent() {
        const listId = `${this.type}-project-list`
        this.childElement.querySelector("ul")!.id = listId; // 중요, renderProject 에서 사용
        this.childElement.querySelector("h2")!.textContent = `${this.type.toUpperCase()} PROJECTS!`;
    }
    private renderProject() {
        const listElOfUl = document.getElementById(`${this.type}-project-list`) as HTMLUListElement;
        listElOfUl.innerHTML = '';
        for(const prjItem of this.assignedProjects) {
            new ProjectItem(this.childElement.querySelector('ul')!.id, prjItem);
        }
    }
    
}

class ProjectInput extends Component<HTMLDivElement, HTMLFormElement> {
    private titleElement: HTMLInputElement;
    private descriptionElement: HTMLInputElement;
    private peopleNumElement: HTMLInputElement;
    // private submitBtnElement: HTMLButtonElement;

    constructor() {
        super("project-input", "app", 'user-input', true);
        this.titleElement = <HTMLInputElement>this.childElement.querySelector("#title");
        this.descriptionElement = <HTMLInputElement>this.childElement.querySelector("#description");
        this.peopleNumElement = <HTMLInputElement>this.childElement.querySelector("#people");
        
        this.configure();
        
    }

    configure(){
        this.childElement.addEventListener('submit', this.submitHandler.bind(this));
    }

    renderContent(): void {
        
    }
    private submitHandler(event: Event) {
        event.preventDefault(); // http 요청을 전송하는 기본값 양식 제출을 방지, 새로고침 방지
        const userInputResult = this.gatherUserInputInfo();
        // 튜플인지 void 인지 체크하고 튜플 시 로직 실행해야함
        // 타입스크립트 튜플도 자바스크립트 관점에선 그냥 배열이란 점을 이용
        if(Array.isArray(userInputResult)) {
            const [title, desc, peopleNum] = userInputResult
            console.log(`projectStateManager`);
            console.log(title, desc, peopleNum);
            projectStateManager.addProject({title:title, description: desc, peopleNumber: peopleNum, status: ProjectStatus.ACTIVE})
            this.clearInput();
        } 
    }

    // 튜플 반환
    // 검증 진행 
    private gatherUserInputInfo(): [string, string, number] | void {
        const title = this.titleElement.value;
        const desc = this.descriptionElement.value;
        const peopleNum = parseInt(this.peopleNumElement.value);
        if(!validate({target:title, required:true, maxLength: 20, minLength: 1})) {
            alert('타이틀 값이 유효하지 않습니다.')
            return ;
        }
        if(!validate({target:desc, required:true, maxLength: 100, minLength: 1})) {
            alert('상세 설명 값이 유효하지 않습니다.')
            return ;
        }
        if(!validate({target:peopleNum, required:true, max: 10, min: 1})) {
            alert('인원 수 값이 유효하지 않습니다.')
            return ;
        }
        return [title, desc, peopleNum];
    }

    private clearInput() {
        this.titleElement.value = "";
        this.descriptionElement.value = "";
        this.peopleNumElement.value = "";
    }
}

const prjInput_01 = new ProjectInput();
const active_prjList_01 = new ProjectList('active');
const finished_prjList_01 = new ProjectList('finished');
