import sys,json,math
sys.path.insert(0,'tools')
import numpy as np, rasterio
from rasterio.warp import reproject, Resampling, calculate_default_transform
from rasterio.transform import from_origin
from rasterio.fill import fillnodata
import fetch_dem, pipeline
c=json.load(open('tools/resorts/les-portes-du-soleil.json'))
b=pipeline.pad(c['osm_bbox'],1500); w,s,e,n=b
W='/tmp/weski-pipe'
import os
if not os.path.exists(W+'/pds_ign.tif'): fetch_dem.ign(W+'/pds_ign.tif',w,s,e,n,res=2.0)
print('ign done',flush=True)
if not os.path.exists(W+'/pds_swiss.tif'): fetch_dem.swiss(W+'/pds_swiss.tif',w,s,e,n)
print('swiss done',flush=True)
from pyproj import Transformer
t=Transformer.from_crs('EPSG:4326','EPSG:32632',always_xy=True)
xs,ys=zip(*(t.transform(lo,la) for lo in (w,e) for la in (s,n)))
res=5.0
x0,y1=math.floor(min(xs)/res)*res,math.ceil(max(ys)/res)*res
nx,ny=int((math.ceil(max(xs)/res)*res-x0)/res),int((y1-math.floor(min(ys)/res)*res)/res)
tr=from_origin(x0,y1,res,res)
out=np.full((ny,nx),-999999.0,dtype='float32')
for f in (W+'/pds_ign.tif',W+'/pds_swiss.tif'):
    with rasterio.open(f) as src:
        a=np.full((ny,nx),-999999.0,dtype='float32')
        reproject(rasterio.band(src,1),a,dst_transform=tr,dst_crs='EPSG:32632',src_nodata=-999999.0,dst_nodata=-999999.0,resampling=Resampling.average)
    a[a<-100]=-999999.0
    m=(out<-9000)&(a>-9000); out[m]=a[m]
bad=out<-9000
print('holes before fill %.2f%%'%(bad.mean()*100))
if bad.any():
    f=fillnodata(np.where(bad,0,out),mask=(~bad).astype('uint8'),max_search_distance=20)
    out=np.where(bad,f,out)
with rasterio.open(W+'/les-portes-du-soleil.tif','w',driver='GTiff',height=ny,width=nx,count=1,dtype='float32',crs='EPSG:32632',transform=tr,nodata=-999999.0,compress='deflate') as d: d.write(out,1)
print('written',nx,ny,'res',res)
