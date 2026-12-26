import {Component,afterNextRender,signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {ApiService, LinkRecord} from '../../services/api';

@Component({selector:'app-home',standalone:true,imports:[FormsModule,CommonModule],
  templateUrl:'./home.html',styleUrl:'./home.css'})
export class HomeComponent {
  longUrl='';
  alias='';
  days=0;
  busy=signal(false);
  message=signal('');
  links=signal<LinkRecord[]>([]);
  qr=signal('');
  selected=signal('');

  constructor(private api:ApiService){
    afterNextRender(()=>{
      try {this.links.set(JSON.parse(localStorage.getItem('link-history')||'[]'))} catch {}
    });
  }
  save(links:LinkRecord[]){
    this.links.set(links);
    try {localStorage.setItem('link-history',JSON.stringify(links))} catch {}
  }
  create(){
    if(this.busy())return;
    this.busy.set(true);
    this.message.set('');
    this.api.shorten(this.longUrl.trim(),this.alias.trim().toLowerCase(),this.days).subscribe({
      next:link=>{
        this.save([link,...this.links()].slice(0,30));
        this.busy.set(false);
        this.longUrl=this.alias='';
        this.message.set('Link created. Ready to share.');
      },
      error:error=>{
        this.busy.set(false);
        this.message.set(error.status===409?'That alias is taken. Choose another.':'Enter a valid HTTP or HTTPS URL and try again.');
      }
    });
  }
  async copy(url:string){
    try {await navigator.clipboard.writeText(url);this.message.set('Copied to clipboard.')}
    catch {this.message.set('Select the link and copy it manually.')}
  }
  async showQR(url:string){
    if(this.selected()===url){this.selected.set('');return}
    try {
      const qr=(await import('qrcode')).default;
      this.qr.set(await qr.toDataURL(url,{width:360,margin:3}));
      this.selected.set(url);
    }catch{this.message.set('Could not generate QR code. Try again.')}
  }
}
