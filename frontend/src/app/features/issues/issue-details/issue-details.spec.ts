import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { IssueDetails } from './issue-details';
describe('IssueDetails', () => {
  let component: IssueDetails;
  let fixture: ComponentFixture<IssueDetails>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IssueDetails],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(IssueDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
