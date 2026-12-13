import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SprintService } from './sprint';
describe('SprintService', () => {
  let service: SprintService;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(SprintService);
  });
  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
