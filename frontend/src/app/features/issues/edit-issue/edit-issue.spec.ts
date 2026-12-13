import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { EditIssue } from './edit-issue';
describe('EditIssue', () => {
  let component: EditIssue;
  let fixture: ComponentFixture<EditIssue>;
  const mockIssue = {
    id: '1',
    project_id: '1',
    sprint_id: null,
    number: 1,
    key: 'SPR-1',
    title: 'Test Issue',
    description: 'Automated frontend testing',
    type: 'TASK',
    status: 'TODO',
    priority: 'MEDIUM',
    story_points: 5,
    assignee_id: null,
    reporter_id: '1',
    backlog_order: 0,
    created_at: '2026-12-13T00:00:00Z',
    updated_at: '2026-12-13T00:00:00Z',
    project: {
      id: '1',
      key: 'SPR',
      name: 'SprintBoard'
    },
    assignee: null,
    reporter: {
      id: '1',
      name: 'Arun',
      avatar_color: '#2563eb'
    },
    sprint: null
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditIssue],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(EditIssue);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('issue', mockIssue);
    fixture.componentRef.setInput('assignees', []);
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should receive the issue title', () => {
    expect(component.issue().title).toBe('Test Issue');
  });
});