// cloudinary/cloudinary.controller.ts
import {
  Body,
  Controller,
  Post,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { CloudinaryService, SignedUploadData } from './cloudinary.service';

import {
  IsString,
  IsOptional,
  IsIn,
  IsBoolean,
  IsNumber,
  Min,
  Max,
  IsArray
} from 'class-validator';
import { Type } from 'class-transformer';
import { AuthGuard } from '@nestjs/passport';


class BatchDeleteDto {
  @IsOptional()
  @IsArray()
  imagePublicIds?: string[];

  @IsOptional()
  @IsArray()
  videoPublicIds?: string[];
}
// DTO for generating signed upload URL
class GenerateSignatureDto {
  @IsOptional()
  @IsString()
  folder?: string;

  @IsOptional()
  @IsIn(['image', 'video', 'auto'])
  resourceType?: 'image' | 'video' | 'auto' = 'auto';

  @IsOptional()
  @IsString()
  publicId?: string;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  overwrite?: boolean = false;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(86400) // Max 24 hours
  @Type(() => Number)
  expiresIn?: number = 3600; // Default 1 hour
}

class DeleteMediaDto {
  @IsString()
  publicId!: string;

  @IsOptional()
  @IsIn(['image', 'video'])
  resourceType?: 'image' | 'video' = 'image';
}



@Controller('media/cloudinary')
export class CloudinaryController {
  private readonly logger = new Logger(CloudinaryController.name);

  constructor(private readonly cloudinaryService: CloudinaryService) { }

  @Post('sign')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async generateSignedUploadData(
    @Body() dto: GenerateSignatureDto,
  ): Promise<SignedUploadData> {
    try {
      this.logger.log(`Generating signed upload data for ${dto.resourceType} in folder ${dto.folder || 'default'}`);

      // Generate signed upload data
      const signedData = this.cloudinaryService.generateSignedUploadData(
        dto.resourceType,
        dto.folder,
        dto.publicId,
        dto.overwrite,
      );

      this.logger.log(`Generated signature for upload: ${signedData.folder}`);

      return signedData;
    } catch (error: any) {
      this.logger.error(`Failed to generate signed upload data: ${error.message}`, error.stack);
      throw new BadRequestException({
        message: 'Failed to generate signed upload data',
        error: error.message,
      });
    }
  }

  @Post('sign-multiple')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async generateMultipleSignedData(
    @Body() body: { files: GenerateSignatureDto[] },
  ): Promise<SignedUploadData[]> {
    try {
      if (!body.files || !Array.isArray(body.files)) {
        throw new BadRequestException('Files array is required');
      }

      if (body.files.length > 10) {
        throw new BadRequestException('Maximum 10 files per request');
      }

      const signedDataPromises = body.files.map(file => {
        return this.cloudinaryService.generateSignedUploadData(
          file.resourceType || 'auto',
          file.folder,
          file.publicId,
          file.overwrite || false,
        );
      });

      const signedData = await Promise.all(signedDataPromises);

      this.logger.log(`Generated ${signedData.length} signed URLs for batch upload`);

      return signedData;
    } catch (error: any) {
      this.logger.error(`Batch signature generation failed: ${error.message}`);
      throw new BadRequestException({
        message: 'Failed to generate batch signatures',
        error: error.message,
      });
    }
  }

  /**
   * Health check endpoint for Cloudinary connectivity
   */
  @Post('health')
  @HttpCode(HttpStatus.OK)
  async healthCheck() {
    try {
      // Test signature generation as health check
      const testData = this.cloudinaryService.generateSignedUploadData('image', 'health-check');

      return {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        cloudinary: {
          cloudName: testData.cloudName,
          apiKey: testData.apiKey ? 'configured' : 'missing',
          signatureGenerated: !!testData.signature,
        },
      };
    } catch (error: any) {
      this.logger.error(`Cloudinary health check failed: ${error.message}`);
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error.message,
      };
    }
  }

  @Post('delete')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async deleteMedia(@Body() dto: DeleteMediaDto) {
    try {
      if (!dto.publicId) {
        throw new BadRequestException('Public ID is required');
      }

      const result = await this.cloudinaryService.deleteMedia(
        dto.publicId,
        dto.resourceType || 'image'
      );

      return {
        success: true,
        message: 'Media deleted successfully',
        result
      };
    } catch (error: any) {
      throw new BadRequestException('Failed to delete media: ' + error.message);
    }
  }
  @Post('batch-delete')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async batchDeleteMedia(@Body() dto: BatchDeleteDto) {
    try {
      if ((!dto.imagePublicIds || dto.imagePublicIds.length === 0) &&
        (!dto.videoPublicIds || dto.videoPublicIds.length === 0)) {
        throw new BadRequestException('At least one imagePublicIds or videoPublicIds array is required');
      }

      const totalCount =
        (dto.imagePublicIds?.length || 0) +
        (dto.videoPublicIds?.length || 0);

      if (totalCount > 50) {
        throw new BadRequestException('Maximum 50 files total per batch delete');
      }

      const result = await this.cloudinaryService.batchDeleteMediaSeparate(
        dto.imagePublicIds || [],
        dto.videoPublicIds || []
      );

      return {
        success: true,
        message: `Deleted ${result.totalDeleted} files successfully`,
        details: result
      };
    } catch (error: any) {
      throw new BadRequestException('Failed to delete media: ' + error.message);
    }
  }
}
