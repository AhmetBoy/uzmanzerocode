from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date
import os
import uuid
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING

app = FastAPI(title="Personel Takip API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGO_URL)
db = client.personel_takip

# Pydantic models
class ServisNoktasi(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ad: str
    koordinat: Optional[str] = None

class ServisNoktasiCreate(BaseModel):
    ad: str
    koordinat: Optional[str] = None

class Firma(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ad: str
    gunluk_personel_talebi: int
    atama_tarihi: date

class FirmaCreate(BaseModel):
    ad: str
    gunluk_personel_talebi: int
    atama_tarihi: date

class Personel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ad: str
    soyad: str
    telefon: str
    yas: int
    servis_noktasi_id: Optional[str] = None
    servis_noktasi: Optional[str] = None
    firma_id: Optional[str] = None
    firma_adi: Optional[str] = None
    tarih: date

class PersonelCreate(BaseModel):
    ad: str
    soyad: str
    telefon: str
    yas: int
    servis_noktasi_id: Optional[str] = None
    firma_id: Optional[str] = None
    tarih: date

class PersonelUpdate(BaseModel):
    ad: Optional[str] = None
    soyad: Optional[str] = None
    telefon: Optional[str] = None
    yas: Optional[int] = None
    servis_noktasi_id: Optional[str] = None
    firma_id: Optional[str] = None
    tarih: Optional[date] = None

class Servis(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    guzergah: str
    tarih: date
    personel_listesi: List[str]

class ServisCreate(BaseModel):
    guzergah: str
    tarih: date
    personel_listesi: List[str]

# Startup event
@app.on_event("startup")
async def startup_event():
    # Create indexes
    await db.personel.create_index("id", unique=True)
    await db.firmalar.create_index("id", unique=True)
    await db.servis_noktalari.create_index("id", unique=True)
    await db.servis.create_index("id", unique=True)

# Health check
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "Personel Takip API is running"}

# Servis Noktaları endpoints
@app.get("/api/servis-noktalari", response_model=List[ServisNoktasi])
async def get_servis_noktalari():
    cursor = db.servis_noktalari.find({})
    return [ServisNoktasi(**doc) async for doc in cursor]

@app.post("/api/servis-noktalari", response_model=ServisNoktasi)
async def create_servis_noktasi(servis_noktasi: ServisNoktasiCreate):
    servis_noktasi_dict = servis_noktasi.dict()
    servis_noktasi_dict["id"] = str(uuid.uuid4())
    
    result = await db.servis_noktalari.insert_one(servis_noktasi_dict)
    if result.inserted_id:
        return ServisNoktasi(**servis_noktasi_dict)
    raise HTTPException(status_code=400, detail="Servis noktası oluşturulamadı")

@app.delete("/api/servis-noktalari/{servis_id}")
async def delete_servis_noktasi(servis_id: str):
    result = await db.servis_noktalari.delete_one({"id": servis_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Servis noktası bulunamadı")
    return {"message": "Servis noktası silindi"}

# Firmalar endpoints
@app.get("/api/firmalar", response_model=List[Firma])
async def get_firmalar():
    cursor = db.firmalar.find({})
    firmalar = []
    async for doc in cursor:
        # Convert date objects to string for JSON serialization
        if isinstance(doc.get('atama_tarihi'), str):
            doc['atama_tarihi'] = datetime.fromisoformat(doc['atama_tarihi']).date()
        firmalar.append(Firma(**doc))
    return firmalar

@app.post("/api/firmalar", response_model=Firma)
async def create_firma(firma: FirmaCreate):
    firma_dict = firma.dict()
    firma_dict["id"] = str(uuid.uuid4())
    # Convert date to string for MongoDB storage
    firma_dict["atama_tarihi"] = firma_dict["atama_tarihi"].isoformat()
    
    result = await db.firmalar.insert_one(firma_dict)
    if result.inserted_id:
        # Convert back to date for response
        firma_dict["atama_tarihi"] = datetime.fromisoformat(firma_dict["atama_tarihi"]).date()
        return Firma(**firma_dict)
    raise HTTPException(status_code=400, detail="Firma oluşturulamadı")

@app.put("/api/firmalar/{firma_id}", response_model=Firma)
async def update_firma(firma_id: str, firma: FirmaCreate):
    firma_dict = firma.dict()
    firma_dict["atama_tarihi"] = firma_dict["atama_tarihi"].isoformat()
    
    result = await db.firmalar.update_one(
        {"id": firma_id}, 
        {"$set": firma_dict}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Firma bulunamadı")
    
    updated_doc = await db.firmalar.find_one({"id": firma_id})
    updated_doc["atama_tarihi"] = datetime.fromisoformat(updated_doc["atama_tarihi"]).date()
    return Firma(**updated_doc)

@app.delete("/api/firmalar/{firma_id}")
async def delete_firma(firma_id: str):
    result = await db.firmalar.delete_one({"id": firma_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Firma bulunamadı")
    return {"message": "Firma silindi"}

# Personel endpoints
@app.get("/api/personel", response_model=List[Personel])
async def get_personel():
    cursor = db.personel.find({})
    personel_list = []
    async for doc in cursor:
        # Convert date string to date object
        if isinstance(doc.get('tarih'), str):
            doc['tarih'] = datetime.fromisoformat(doc['tarih']).date()
            
        # Get servis noktasi name
        if doc.get('servis_noktasi_id'):
            servis_noktasi = await db.servis_noktalari.find_one({"id": doc['servis_noktasi_id']})
            doc['servis_noktasi'] = servis_noktasi['ad'] if servis_noktasi else None
        
        # Get firma name
        if doc.get('firma_id'):
            firma = await db.firmalar.find_one({"id": doc['firma_id']})
            doc['firma_adi'] = firma['ad'] if firma else None
            
        personel_list.append(Personel(**doc))
    return personel_list

@app.post("/api/personel", response_model=Personel)
async def create_personel(personel: PersonelCreate):
    personel_dict = personel.dict()
    personel_dict["id"] = str(uuid.uuid4())
    personel_dict["tarih"] = personel_dict["tarih"].isoformat()
    
    result = await db.personel.insert_one(personel_dict)
    if result.inserted_id:
        personel_dict["tarih"] = datetime.fromisoformat(personel_dict["tarih"]).date()
        
        # Get servis noktasi name
        if personel_dict.get('servis_noktasi_id'):
            servis_noktasi = await db.servis_noktalari.find_one({"id": personel_dict['servis_noktasi_id']})
            personel_dict['servis_noktasi'] = servis_noktasi['ad'] if servis_noktasi else None
        
        # Get firma name
        if personel_dict.get('firma_id'):
            firma = await db.firmalar.find_one({"id": personel_dict['firma_id']})
            personel_dict['firma_adi'] = firma['ad'] if firma else None
            
        return Personel(**personel_dict)
    raise HTTPException(status_code=400, detail="Personel oluşturulamadı")

@app.put("/api/personel/{personel_id}", response_model=Personel)
async def update_personel(personel_id: str, personel: PersonelUpdate):
    update_dict = {k: v for k, v in personel.dict().items() if v is not None}
    if 'tarih' in update_dict:
        update_dict["tarih"] = update_dict["tarih"].isoformat()
    
    if not update_dict:
        raise HTTPException(status_code=400, detail="Güncelleme için veri gerekli")
    
    result = await db.personel.update_one(
        {"id": personel_id}, 
        {"$set": update_dict}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Personel bulunamadı")
    
    updated_doc = await db.personel.find_one({"id": personel_id})
    updated_doc["tarih"] = datetime.fromisoformat(updated_doc["tarih"]).date()
    
    # Get servis noktasi name
    if updated_doc.get('servis_noktasi_id'):
        servis_noktasi = await db.servis_noktalari.find_one({"id": updated_doc['servis_noktasi_id']})
        updated_doc['servis_noktasi'] = servis_noktasi['ad'] if servis_noktasi else None
    
    # Get firma name
    if updated_doc.get('firma_id'):
        firma = await db.firmalar.find_one({"id": updated_doc['firma_id']})
        updated_doc['firma_adi'] = firma['ad'] if firma else None
        
    return Personel(**updated_doc)

@app.delete("/api/personel/{personel_id}")
async def delete_personel(personel_id: str):
    result = await db.personel.delete_one({"id": personel_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Personel bulunamadı")
    return {"message": "Personel silindi"}

# Servis endpoints
@app.get("/api/servis", response_model=List[Servis])
async def get_servis():
    cursor = db.servis.find({})
    servis_list = []
    async for doc in cursor:
        if isinstance(doc.get('tarih'), str):
            doc['tarih'] = datetime.fromisoformat(doc['tarih']).date()
        servis_list.append(Servis(**doc))
    return servis_list

@app.post("/api/servis", response_model=Servis)
async def create_servis(servis: ServisCreate):
    servis_dict = servis.dict()
    servis_dict["id"] = str(uuid.uuid4())
    servis_dict["tarih"] = servis_dict["tarih"].isoformat()
    
    result = await db.servis.insert_one(servis_dict)
    if result.inserted_id:
        servis_dict["tarih"] = datetime.fromisoformat(servis_dict["tarih"]).date()
        return Servis(**servis_dict)
    raise HTTPException(status_code=400, detail="Servis oluşturulamadı")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)