import { Component, OnInit, inject, signal ,computed} from '@angular/core';
import { ActivatedRoute ,RouterLink} from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { IssueService } from '../../services/issue';
import { Issue } from '../../models/issue';
import { FormsModule } from '@angular/forms';
import { CreateIssue } from '../issues/create-issue/create-issue';
@Component({
  selector: 'app-backlog',
  standalone: true,
  imports: [FormsModule,CreateIssue,RouterLink],
  templateUrl: './backlog.html',
  styleUrl: './backlog.css'
})
export class Backlog implements OnInit {
  private issueService = inject(IssueService);
  private route = inject(ActivatedRoute);
  issues = signal<Issue[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');
  projectId = '';
  searchText=signal('')
  selectedPriority=signal('ALL')
  selectedType=signal('ALL')
  selectedAssignee=signal('ALL')
  assignees=computed(()=>{
    const members =new Map<string,string>()
    this.issues().forEach(issue=>{
      if(issue.assignee){
        members.set(
          issue.assignee.id,
          issue.assignee.name
        )
      }
    })
    return Array.from(members,([id,name])=>({
      id,name
    }))
  })
  filteredIssues = computed(() => {
  const search = this.searchText().toLowerCase().trim();
  const priority = this.selectedPriority();
  const type = this.selectedType();
  const assignee = this.selectedAssignee();
  return this.issues().filter(issue => {
    const matchesSearch =
      issue.title.toLowerCase().includes(search) ||
      issue.key.toLowerCase().includes(search);
    const matchesPriority =
      priority === 'ALL' ||
      issue.priority === priority;
    const matchesType =
      type === 'ALL' ||
      issue.type === type;
    const matchesAssignee =
      assignee === 'ALL' ||
      (assignee === 'UNASSIGNED'
        ? issue.assignee_id === null
        : issue.assignee_id === assignee);
    return (
      matchesSearch &&
      matchesPriority &&
      matchesType &&
      matchesAssignee
    );
  });
});
isCreateFormVisible=signal(false)
openCreateForm():void{
  this.isCreateFormVisible.set(true)
}
closeCreateForm():void{
  this.isCreateFormVisible.set(false)
}
onIssueCreated():void{
  this.closeCreateForm()
  this.resetFilters();
  this.loadIssues()
}
resetFilters():void{
  this.searchText.set(''),
  this.selectedPriority.set('ALL'),
  this.selectedType.set('ALL'),
  this.selectedAssignee.set('ALL')
}
  activeSprintIssues=computed(()=>
  this.filteredIssues().filter(issue=>issue.sprint?.state==='PLANNED'))
  plannedSprintIssues=computed(()=>
  this.filteredIssues().filter(issue=>issue.sprint?.state==='ACTIVE'))
  backlogIssues=computed(()=>
  this.filteredIssues().filter(issue=>issue.sprint_id===null))
  completedSprintIssues=computed(()=>
  this.filteredIssues().filter(issue=>issue.sprint?.state==='COMPLETED'))
  ngOnInit(): void {
    this.projectId =
      this.route.snapshot.paramMap.get('projectId') || '1';
    this.loadIssues();
  }
  loadIssues(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.issueService.getAllIssues(this.projectId)
      .subscribe({
        next: (data: Issue[]) => {
          this.issues.set(data);
          this.isLoading.set(false);
          console.log('Issues:', data);
        },
        error: (error: HttpErrorResponse) => {
          console.error(error);
          this.errorMessage.set(
            error.error?.error ||
            error.error?.message ||
            'Failed to fetch issues'
          );
          this.isLoading.set(false);
        }
      });
  }
}
