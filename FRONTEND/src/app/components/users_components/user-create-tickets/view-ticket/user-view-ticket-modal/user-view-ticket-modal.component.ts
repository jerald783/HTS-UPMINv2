import { Component, EventEmitter, Inject, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { TicketService } from '../../../../../../services/UserServices/ticket.service';
import { UserService } from '../../../../../../services/UserServices/user.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-user-view-ticket-modal',
  standalone: false,
  templateUrl: './user-view-ticket-modal.component.html',
  styleUrl: './user-view-ticket-modal.component.scss',
})
export class UserViewTicketModalComponent implements OnInit {
  isStudent = false;
  parsedExtraFields: { key: string; value: any }[] = [];

  constructor(
    private tICKET: TicketService,
    private userService: UserService,
    public dialogRef: MatDialogRef<UserViewTicketModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    const role = this.data?.Role || this.data?.UserRole || this.userService.getUserRole();
    this.isStudent = role?.toLowerCase() === 'student';

    // Parse extra fields if available and user is NOT a student
    if (!this.isStudent && this.data?.ExtraFields) {
      try {
        const fieldsObj = typeof this.data.ExtraFields === 'string' 
          ? JSON.parse(this.data.ExtraFields) 
          : this.data.ExtraFields;

        this.parsedExtraFields = Object.keys(fieldsObj).map((key) => ({
          key,
          value: fieldsObj[key],
        }));
      } catch (e) {
        console.error('Error parsing ExtraFields:', e);
      }
    }
  }

  close(): void {
    this.dialogRef.close();
  }

  viewFile(fileName: string) {
    const url = this.tICKET.getTicketFile(fileName);
    window.open(url, '_blank');
  }
}