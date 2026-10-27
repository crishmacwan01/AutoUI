import { NextResponse } from 'next/server';
import { getAllLocalComponents, deleteLocalComponent } from '@/lib/ragStore';

export async function GET() {
  try {
    const components = getAllLocalComponents();
    
    // We don't need to send the entire raw code for the grid preview if it's too large,
    // but since we are using react-live, we actually DO need the raw code to render the previews.
    return NextResponse.json({ components }, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching components:', error);
    return NextResponse.json(
      { message: 'An error occurred fetching the components.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { message: 'Missing component ID' },
        { status: 400 }
      );
    }
    
    const deleted = deleteLocalComponent(id);
    if (deleted) {
      return NextResponse.json(
        { message: 'Component deleted successfully' },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { message: 'Component not found or could not be deleted' },
        { status: 404 }
      );
    }
  } catch (error: any) {
    console.error('Error deleting component:', error);
    return NextResponse.json(
      { message: 'An error occurred deleting the component.', error: error.message },
      { status: 500 }
    );
  }
}

