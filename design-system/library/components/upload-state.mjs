// The state of one uploaded file, as an icon and words. Used by Document slots and Notifications.
export const uploadState = (state, progress = 0) => ({
  uploading: `<div class="dg-upload-state">
  <p class="dg-upload-state__line">{{icon:UploadSimple}}Uploading, ${progress}%</p>
  <div class="dg-upload-state__bar" role="progressbar" aria-label="Upload" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"><span style="transform:scaleX(${progress / 100})"></span></div>
</div>`,
  reading: `<div class="dg-upload-state dg-upload-state--reading"><p class="dg-upload-state__line">{{icon:CircleNotch}}Reading the file</p></div>`,
  used: `<div class="dg-upload-state dg-upload-state--used"><p class="dg-upload-state__line">{{icon:CheckCircle:fill}}Used in score</p></div>`,
  failed: `<div class="dg-upload-state dg-upload-state--failed">
  <p class="dg-upload-state__line">{{icon:WarningCircle:fill}}Couldn’t read</p>
  <p class="dg-upload-state__why">The copy we got from MCA has pages we can’t read. Download a fresh PDF from the MCA site, or ask your accountant for the signed copy.</p>
</div>`,
})[state];
