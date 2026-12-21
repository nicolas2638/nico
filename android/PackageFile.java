package be.nicolashub.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

public final class PackageFile extends ContentProvider {
    static final String MIME="application/vnd.android.package-archive";
    static final String ROOT="content://be.nicolashub.app.packages/";
    private File file(Uri uri){
        String name=uri.getLastPathSegment();
        if(name==null || !name.matches("[a-f0-9]{64}\\.apk") || !uri.toString().equals(ROOT+name)) throw new IllegalArgumentException();
        return new File(getContext().getCacheDir(),name);
    }
    public boolean onCreate(){return true;}
    public String getType(Uri uri){file(uri);return MIME;}
    public ParcelFileDescriptor openFile(Uri uri,String mode) throws FileNotFoundException{
        if(!"r".equals(mode))throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file(uri),ParcelFileDescriptor.MODE_READ_ONLY);
    }
    public Cursor query(Uri uri,String[] fields,String filter,String[] args,String sort){
        File f=file(uri);
        if(fields==null)fields=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor c=new MatrixCursor(fields);
        MatrixCursor.RowBuilder b=c.newRow();
        for(String key:fields){
            if(OpenableColumns.SIZE.equals(key)) b.add(f.length());
            else if(OpenableColumns.DISPLAY_NAME.equals(key)) b.add("NicolasHub.apk");
            else b.add(null);
        }
        return c;
    }
    public Uri insert(Uri uri,ContentValues vals){throw new UnsupportedOperationException();}
    public int update(Uri uri,ContentValues vals,String sel,String[] args){throw new UnsupportedOperationException();}
    public int delete(Uri uri,String sel,String[] args){throw new UnsupportedOperationException();}
}
