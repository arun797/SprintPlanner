import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Comments } from './comments';
describe('Comments', () => {
  let component: Comments;
  let fixture: ComponentFixture<Comments>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Comments],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(Comments);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('issueId', '1');
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should receive the issue ID', () => {
    expect(component.issueId()).toBe('1');
  });
});