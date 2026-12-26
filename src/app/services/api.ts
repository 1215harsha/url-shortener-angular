import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
export interface LinkRecord {shortUrl:string; destination:string; expires:number|null}
@Injectable({providedIn:'root'})
export class ApiService {
  constructor(private http:HttpClient){}
  shorten(longUrl:string,alias:string,days:number){
    return this.http.post<LinkRecord>('/api/shorten',{longUrl,alias,days});
  }
}
